import {
  type DoorOpenedPacket,
  encodeEnterOpenedRoom,
  encodeEnterRoom,
  encodeLeaveRoom,
  encodePong,
  encodeRequestIgnored,
  encodeRequestPlayer,
  encodeRequestPurse,
  encodeSendPluginMessage,
  type GroupFoundedPacket,
  type IncomingPacket,
  PacketStream,
  type ServerFailedPacket,
} from '@volt/protocol';
import type { PluginMessage } from '@volt/world';
import { AvatarCommands } from './avatar-commands.ts';
import { BelongingsCommands } from './belongings-commands.ts';
import { CameraCommands } from './camera-commands.ts';
import { CommunityCommands } from './community-commands.ts';
import { ContentsCommands } from './contents-commands.ts';
import { followSocket } from './follow-socket.ts';
import { FigureCommands } from './figure-commands.ts';
import { CompanionCommands } from './companion-commands.ts';
import { FriendCommands } from './friend-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';
import { FurnitureSettingsCommands } from './furniture-settings-commands.ts';
import { InventoryCommands } from './inventory-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { ModerationCommands } from './moderation-commands.ts';
import { MusicCommands } from './music-commands.ts';
import { NavigatorCommands } from './navigator-commands.ts';
import type { EarlySocket } from './open-socket.ts';
import { OwnershipCommands } from './ownership-commands.ts';
import { PacketIntake } from './packet-intake.ts';
import type { PacketSender } from './packet-sender.ts';
import { PollCommands } from './poll-commands.ts';
import { PreferenceCommands } from './preference-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { ProgressCommands } from './progress-commands.ts';
import { RoomReputationCommands } from './room-reputation-commands.ts';
import { SafetyCommands } from './safety-commands.ts';
import { SessionEnding, type SessionStatus } from './session-ending.ts';
import { ShopCommands } from './shop-commands.ts';
import { SnowstormCommands } from './snowstorm-commands.ts';
import { StaffCommands } from './staff-commands.ts';
import { TradeCommands } from './trade-commands.ts';
import { WiredCommands } from './wired-commands.ts';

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
  readonly belongings: BelongingsCommands;
  readonly camera: CameraCommands;
  readonly community: CommunityCommands;
  readonly contents: ContentsCommands;
  readonly figure: FigureCommands;
  readonly companions: CompanionCommands;
  readonly friends: FriendCommands;
  readonly furniture: FurnitureCommands;
  readonly furnitureSettings: FurnitureSettingsCommands;
  readonly inventory: InventoryCommands;
  readonly moderation: ModerationCommands;
  readonly music: MusicCommands;
  readonly navigator: NavigatorCommands;
  readonly ownership: OwnershipCommands;
  readonly polls: PollCommands;
  readonly preferences: PreferenceCommands;
  readonly profile: ProfileCommands;
  readonly progress: ProgressCommands;
  readonly reputation: RoomReputationCommands;
  readonly safety: SafetyCommands;
  readonly shop: ShopCommands;
  readonly snowstorm: SnowstormCommands;
  readonly staff: StaffCommands;
  readonly trade: TradeCommands;
  readonly wired: WiredCommands;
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
    this.#intake = new PacketIntake(
      options.world,
      (packet) => {
        if (!this.#isBlockedName(packet)) this.#handle(packet);
      },
      () => this.inventory.stopAwaiting(),
    );
    const send: PacketSender = (packet) => this.#socket.send(packet);
    const sendFromPanel: PacketSender = (packet) => {
      send(packet);
      this.#intake.expectPanelPackets();
    };
    this.avatar = new AvatarCommands(options.world.player, send);
    this.belongings = new BelongingsCommands(options.world, send);
    this.camera = new CameraCommands(options.world.camera, send);
    this.contents = new ContentsCommands(options.world, sendFromPanel);
    this.community = new CommunityCommands(options.world, send);
    this.figure = new FigureCommands(send);
    this.companions = new CompanionCommands(options.world, send);
    this.friends = new FriendCommands(options.world, send);
    this.furniture = new FurnitureCommands(options.world.room, send);
    this.furnitureSettings = new FurnitureSettingsCommands(send);
    this.inventory = new InventoryCommands(options.world.inventory, sendFromPanel);
    this.moderation = new ModerationCommands(options.world.room, send);
    this.music = new MusicCommands(options.world.music, send);
    this.navigator = new NavigatorCommands(options.world, send);
    this.ownership = new OwnershipCommands(options.world, sendFromPanel);
    this.polls = new PollCommands(send);
    this.preferences = new PreferenceCommands(options.world.preferences, send);
    this.profile = new ProfileCommands(sendFromPanel);
    this.progress = new ProgressCommands(options.world.progress, send);
    this.reputation = new RoomReputationCommands(options.world, send);
    this.safety = new SafetyCommands(options.world, send);
    this.shop = new ShopCommands(options.world, send, sendFromPanel);
    this.snowstorm = new SnowstormCommands(options.world, this, sendFromPanel);
    this.staff = new StaffCommands(sendFromPanel);
    this.trade = new TradeCommands(sendFromPanel);
    this.wired = new WiredCommands(options.world, send);
    followSocket(options.earlySocket, {
      onMessage: (chunk) => this.#receive(chunk),
      onEnd: (ending) => this.#ending.endSocket(ending, this.#isArriving),
    });
    setTimeout(() => {
      if (this.#isArriving) this.disconnect();
    }, LONGEST_ARRIVAL_MILLISECONDS);
  }

  enterRoom(roomId: number, password = ''): void {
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

  disconnect(): void {
    this.#socket.close();
  }

  #welcome(): void {
    this.#socket.send(encodeRequestPlayer());
    this.#socket.send(encodeRequestPurse());
    this.#socket.send(encodeRequestIgnored());
    this.belongings.badges.requestOwned();
    this.safety.requestBlocked();
    this.friends.requestEverything();
    this.community.forums.countUnread();
    this.preferences.request();
    if (this.#options.firstRoomId > 0) this.enterRoom(this.#options.firstRoomId);
    this.navigator.requestChoices();
    this.progress.requestEarnings();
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
    this.community.follow(packet);
    this.inventory.follow(packet);
    this.companions.follow(packet);
    this.music.follow(packet);
    this.progress.follow(packet.kind);
    this.wired.follow(packet);
    this.snowstorm.follow(packet.kind);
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
    this.community.groups.open(groupId);
  }

  #refreshCatalogue(): void {
    if (this.#options.world.catalogue.nodes) this.shop.catalogue.request();
    if (this.#options.world.warehouse.stock.nodes) this.shop.warehouse.request();
  }
}
