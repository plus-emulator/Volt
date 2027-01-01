import {
  type DoorOpenedPacket,
  encodeCountUnreadForums,
  encodeEnterOpenedRoom,
  encodeEnterRoom,
  encodeLeaveRoom,
  encodePong,
  encodeRequestBadgeParts,
  encodeRequestBadges,
  encodeRequestBlocked,
  encodeRequestEarnings,
  encodeRequestIgnored,
  encodeRequestPlayer,
  encodeRequestPreferences,
  encodeRequestPurse,
  encodeSendPluginMessage,
  type GroupFoundedPacket,
  type IncomingPacket,
  PacketStream,
  type ServerFailedPacket,
} from '@volt/protocol';
import type { PluginMessage } from '@volt/world';
import { AvatarCommands } from './avatar-commands.ts';
import { ClickCommands } from './click-commands.ts';
import { ClubCommands } from './club-commands.ts';
import { deferCommands } from './defer-commands.ts';
import { followSocket } from './follow-socket.ts';
import { FriendCommands } from './friend-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { MusicCommands } from './music-commands.ts';
import { NavigatorCommands } from './navigator-commands.ts';
import type { EarlySocket } from './open-socket.ts';
import { PacketIntake } from './packet-intake.ts';
import type { PacketSender } from './packet-sender.ts';
import type { PanelCommands } from './panel-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { RankingCommands } from './ranking-commands.ts';
import { RoomReputationCommands } from './room-reputation-commands.ts';
import { LOGGED_OUT_REASON, SessionEnding, type SessionStatus } from './session-ending.ts';
import { TargetedOfferCommands } from './targeted-offer-commands.ts';

const EARNINGS_CHANGES: ReadonlySet<IncomingPacket['kind']> = new Set(['earningsAdded', 'earningsClaimed']);
const LONGEST_ARRIVAL_MILLISECONDS = 30_000;
const FIRST_CLOSING_CODE = 1001;
const LAST_CLOSING_CODE = 1019;

const isClosingCode = (errorCode: number): boolean => errorCode >= FIRST_CLOSING_CODE && errorCode <= LAST_CLOSING_CODE;

interface SessionOptions {
  readonly earlySocket: EarlySocket;
  readonly firstRoomId: number;
  readonly world: HotelWorld;
  readonly onStatusChange: (status: SessionStatus) => void;
}

export class HotelSession {
  readonly avatar: AvatarCommands;
  readonly clicks: ClickCommands;
  readonly club: ClubCommands;
  readonly friends: FriendCommands;
  readonly furniture: FurnitureCommands;
  readonly music: MusicCommands;
  readonly navigator: NavigatorCommands;
  readonly panelCommands: PanelCommands;
  readonly profile: ProfileCommands;
  readonly rankings: RankingCommands;
  readonly reputation: RoomReputationCommands;
  readonly targetedOffers: TargetedOfferCommands;
  readonly #options: SessionOptions;
  readonly #socket: WebSocket;
  readonly #packets = new PacketStream();
  readonly #ending: SessionEnding;
  readonly #intake: PacketIntake;
  #isArriving = true;

  constructor(options: SessionOptions) {
    this.#options = options;
    this.#socket = options.earlySocket.socket;
    this.#ending = new SessionEnding(options.onStatusChange);
    const send: PacketSender = (packet) => this.#socket.send(packet);
    this.#intake = new PacketIntake({
      world: options.world,
      doors: this,
      send,
      handle: (packet) => {
        if (!this.#isBlockedName(packet)) this.#handle(packet);
      },
    });
    this.panelCommands = deferCommands(this.#intake.runCommand);
    this.avatar = new AvatarCommands(options.world.player, send);
    this.clicks = new ClickCommands(send);
    this.club = new ClubCommands(send);
    this.friends = new FriendCommands(options.world, send);
    this.furniture = new FurnitureCommands(options.world.room, send);
    this.music = new MusicCommands(options.world.music, send);
    this.navigator = new NavigatorCommands(options.world, send);
    this.profile = new ProfileCommands((packet) => {
      send(packet);
      this.loadPanelCommands();
    });
    this.rankings = new RankingCommands(send);
    this.reputation = new RoomReputationCommands(options.world, send);
    this.targetedOffers = new TargetedOfferCommands(options.world.targetedOffers, send);
    followSocket(options.earlySocket, {
      onMessage: (chunk) => this.#receive(chunk),
      onEnd: (ending) => {
        options.world.targetedOffers.receive(undefined);
        this.#ending.endSocket(ending, this.#isArriving);
      },
    });
    setTimeout(() => {
      if (this.#isArriving) this.disconnect();
    }, LONGEST_ARRIVAL_MILLISECONDS);
  }

  readonly loadPanelCommands = (): void => this.#intake.loadPanelCommands();

  readonly requestBadgeKit = (): void => this.#socket.send(encodeRequestBadgeParts());

  enterRoom(roomId: number, password = ''): void {
    this.#options.world.navigator.stopAtDoor(undefined);
    this.#options.world.navigator.stopCreating();
    this.#options.world.room.startEntry(roomId, password !== '');
    this.#socket.send(encodeEnterRoom({ roomId, password }));
  }

  leaveRoom(): void {
    this.#options.world.room.leave();
    this.#socket.send(encodeLeaveRoom());
  }

  sendPluginMessage(message: PluginMessage): void {
    this.#socket.send(encodeSendPluginMessage(message));
  }

  logOut(): void {
    this.#ending.endWithReason(LOGGED_OUT_REASON, false);
    this.disconnect();
  }

  disconnect(): void {
    this.#socket.close();
  }

  #welcome(): void {
    this.#socket.send(encodeRequestPlayer());
    this.#socket.send(encodeRequestPurse());
    this.#socket.send(encodeRequestIgnored());
    this.#socket.send(encodeRequestBadges());
    this.#socket.send(encodeRequestBlocked());
    this.friends.requestEverything();
    this.#socket.send(encodeCountUnreadForums());
    this.#socket.send(encodeRequestPreferences());
    if (this.#options.firstRoomId > 0) this.enterRoom(this.#options.firstRoomId);
    this.navigator.requestChoices();
    this.#requestEarnings();
  }

  #requestEarnings(): void {
    this.#socket.send(encodeRequestEarnings());
  }

  #receive(chunk: ArrayBuffer): void {
    try {
      for (const frame of this.#packets.split(new Uint8Array(chunk))) this.#intake.receive(frame);
    } catch (error) {
      reportError(error);
      this.disconnect();
    }
  }

  #isBlockedName(packet: IncomingPacket): boolean {
    if (packet.kind !== 'profileOpened') return false;
    return this.#options.world.blockList.takeAwaitedName({ id: packet.accountId, name: packet.name });
  }

  #handle(packet: IncomingPacket): void {
    if (packet.kind === 'ping') this.#socket.send(encodePong());
    else if (packet.kind === 'loginAccepted') this.#welcome();
    else if (packet.kind === 'loginRefused') this.#ending.endWithReason(packet.reason, this.#isArriving);
    else if (packet.kind === 'serverFailed') this.#receiveFailure(packet);
    else if (packet.kind === 'catalogueChanged') this.#refreshCatalogue();
    else if (packet.kind === 'roomForwarded' || packet.kind === 'roomCreated') this.enterRoom(packet.roomId);
    else this.#apply(packet);
  }

  #receiveFailure(packet: ServerFailedPacket): void {
    if (isClosingCode(packet.errorCode)) this.disconnect();
    else this.#apply(packet);
  }

  #apply(packet: IncomingPacket): void {
    if (packet.kind === 'maintenanceAnnounced') this.#ending.announceMaintenance(packet.isUnderMaintenance);
    if (packet.kind === 'doorOpened') this.#enterOpenedRoom(packet);
    if (packet.kind === 'pluginMessageReceived') this.#options.world.pluginMessages.receive(packet);
    if (packet.kind === 'homeRoomChosen') this.#arrive(packet.homeRoomId);
    if (packet.kind === 'groupFounded') this.#showFoundedGroup(packet);
    this.#intake.apply(packet);
    this.navigator.follow(packet);
    this.music.follow(packet);
    if (EARNINGS_CHANGES.has(packet.kind)) this.#requestEarnings();
    if (packet.kind === 'roomEntered') this.rankings.requestAll();
  }

  #arrive(homeRoomId: number): void {
    if (!this.#isArriving) return;
    this.#isArriving = false;
    if (this.#options.firstRoomId === 0 && homeRoomId > 0) this.enterRoom(homeRoomId);
    this.#ending.change('signedIn');
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.world.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
  }

  #showFoundedGroup({ groupId, roomId }: GroupFoundedPacket): void {
    this.navigator.requestRoomDetails(roomId);
    this.panelCommands.groups.open(groupId);
  }

  #refreshCatalogue(): void {
    if (this.#options.world.catalogue.nodes) this.panelCommands.catalogue.request();
    if (this.#options.world.warehouse.stock.nodes) this.panelCommands.warehouse.request();
  }
}
