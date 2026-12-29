import {
  type DoorOpenedPacket,
  encodeAnswerDoorbell,
  encodeClientHello,
  encodeEnterOpenedRoom,
  encodeEnterRoom,
  encodeLeaveRoom,
  encodeLogin,
  encodePong,
  encodeRequestIgnored,
  encodeRequestInventory,
  encodeRequestPlayer,
  encodeRequestPurse,
  encodeRequestRoomDetails,
  encodeSearchRooms,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type {
  Badges,
  Catalogue,
  Closet,
  FurnitureContents,
  Inventory,
  Navigator,
  Ownership,
  Player,
  Profile,
  Purse,
  Room,
  RoomSearch,
  Trade,
} from '@volt/world';
import { type AnnouncementsWorld, applyAnnouncementsPacket } from './apply-announcements-packet.ts';
import { applyBadgesPacket } from './apply-badges-packet.ts';
import { applyCataloguePacket } from './apply-catalogue-packet.ts';
import { applyContentsPacket } from './apply-contents-packet.ts';
import { applyClosetPacket } from './apply-closet-packet.ts';
import { applyFriendsPacket, type FriendsWorld } from './apply-friends-packet.ts';
import { applyInventoryPacket } from './apply-inventory-packet.ts';
import { applyNavigatorPacket } from './apply-navigator-packet.ts';
import { applyOwnershipPacket } from './apply-ownership-packet.ts';
import { applyPlayerPacket } from './apply-player-packet.ts';
import { applyProfilePacket } from './apply-profile-packet.ts';
import { applyPursePacket } from './apply-purse-packet.ts';
import { applyRoomPacket } from './apply-room-packet.ts';
import { applyTradePacket } from './apply-trade-packet.ts';
import { AvatarCommands } from './avatar-commands.ts';
import { BadgeCommands } from './badge-commands.ts';
import { CatalogueCommands } from './catalogue-commands.ts';
import { ContentsCommands } from './contents-commands.ts';
import { FigureCommands } from './figure-commands.ts';
import { FriendCommands } from './friend-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';
import { ModerationCommands } from './moderation-commands.ts';
import { NavigatorCommands } from './navigator-commands.ts';
import { OwnershipCommands } from './ownership-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { TradeCommands } from './trade-commands.ts';

const CLIENT_TYPE = 'HTML5';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;

export type SessionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelWorld extends AnnouncementsWorld, FriendsWorld {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly navigator: Navigator;
  readonly ownership: Ownership;
  readonly player: Player;
  readonly closet: Closet;
  readonly purse: Purse;
  readonly catalogue: Catalogue;
  readonly contents: FurnitureContents;
  readonly trade: Trade;
  readonly badges: Badges;
  readonly profile: Profile;
}

interface SessionOptions {
  readonly socketUrl: string;
  readonly ticket: string;
  readonly world: HotelWorld;
  readonly onStatusChange: (status: SessionStatus) => void;
}

export class HotelSession {
  readonly avatar: AvatarCommands;
  readonly badges: BadgeCommands;
  readonly catalogue: CatalogueCommands;
  readonly contents: ContentsCommands;
  readonly figure: FigureCommands;
  readonly friends: FriendCommands;
  readonly furniture: FurnitureCommands;
  readonly moderation: ModerationCommands;
  readonly navigator: NavigatorCommands;
  readonly ownership: OwnershipCommands;
  readonly profile: ProfileCommands;
  readonly trade: TradeCommands;
  readonly #options: SessionOptions;
  readonly #socket: WebSocket;
  readonly #packets = new PacketStream();
  #status: SessionStatus = 'connecting';

  constructor(options: SessionOptions) {
    this.#options = options;
    this.#socket = new WebSocket(options.socketUrl);
    this.avatar = new AvatarCommands(options.world.player, (packet) => this.#socket.send(packet));
    this.badges = new BadgeCommands((packet) => this.#socket.send(packet));
    this.catalogue = new CatalogueCommands((packet) => this.#socket.send(packet));
    this.contents = new ContentsCommands(options.world.contents, (packet) => this.#socket.send(packet));
    this.figure = new FigureCommands((packet) => this.#socket.send(packet));
    this.friends = new FriendCommands(options.world, (packet) => this.#socket.send(packet));
    this.furniture = new FurnitureCommands(options.world.room, (packet) => this.#socket.send(packet));
    this.moderation = new ModerationCommands(options.world.room, (packet) => this.#socket.send(packet));
    this.navigator = new NavigatorCommands((packet) => this.#socket.send(packet));
    this.ownership = new OwnershipCommands(options.world, (packet) => this.#socket.send(packet));
    this.profile = new ProfileCommands((packet) => this.#socket.send(packet));
    this.trade = new TradeCommands((packet) => this.#socket.send(packet));
    this.#socket.binaryType = 'arraybuffer';
    this.#socket.addEventListener('open', () => this.#signIn());
    this.#socket.addEventListener('message', ({ data: chunk }: MessageEvent<ArrayBuffer>) => this.#receive(chunk));
    this.#socket.addEventListener('close', () => this.#changeStatus('closed'));
  }

  enterRoom(roomId: number, password = ''): void {
    this.#options.world.room.startEntry(roomId);
    this.#socket.send(encodeEnterRoom({ roomId, password }));
  }

  leaveRoom(): void {
    this.#options.world.room.leave();
    this.#socket.send(encodeLeaveRoom());
  }

  answerDoorbell(playerName: string, isWelcome: boolean): void {
    this.#options.world.room.forgetVisitor(playerName);
    this.#socket.send(encodeAnswerDoorbell({ playerName, isWelcome }));
  }

  searchRooms({ category, query }: RoomSearch): void {
    this.#socket.send(encodeSearchRooms({ category, query }));
  }

  requestInventory(): void {
    this.#socket.send(encodeRequestInventory());
  }

  disconnect(): void {
    this.#socket.close();
  }

  #signIn(): void {
    const { ticket } = this.#options;
    this.#socket.send(
      encodeClientHello({
        build: PROTOCOL_BUILD,
        clientType: CLIENT_TYPE,
        platform: BROWSER_PLATFORM,
        deviceCategory: BROWSER_DEVICE,
      }),
    );
    this.#socket.send(encodeLogin({ ticket, elapsedMilliseconds: Math.round(performance.now()) }));
  }

  #welcome(): void {
    this.#socket.send(encodeRequestPlayer());
    this.#socket.send(encodeRequestPurse());
    this.#socket.send(encodeRequestIgnored());
    this.friends.requestEverything();
    this.#changeStatus('signedIn');
  }

  #receive(chunk: ArrayBuffer): void {
    for (const packet of this.#packets.decode(new Uint8Array(chunk))) this.#handle(packet);
  }

  #handle(packet: IncomingPacket): void {
    if (packet.kind === 'ping') this.#socket.send(encodePong());
    else if (packet.kind === 'loginAccepted') this.#welcome();
    else if (packet.kind === 'loginRefused') this.#changeStatus('refused');
    else if (packet.kind === 'inventoryOutdated') this.#refreshInventory();
    else if (packet.kind === 'catalogueChanged') this.#refreshCatalogue();
    else if (packet.kind === 'roomForwarded' || packet.kind === 'roomCreated') this.enterRoom(packet.roomId);
    else this.#apply(packet);
  }

  #apply(packet: IncomingPacket): void {
    if (packet.kind === 'doorOpened') this.#enterOpenedRoom(packet);
    if (packet.kind === 'roomEntered' || packet.kind === 'roomChanged') this.#requestRoomDetails(packet.roomId);
    applyRoomPacket(this.#options.world.room, packet.kind, packet);
    applyNavigatorPacket(this.#options.world.navigator, packet.kind, packet);
    applyOwnershipPacket(this.#options.world.ownership, packet.kind, packet);
    applyPlayerPacket(this.#options.world.player, packet.kind, packet);
    applyClosetPacket(this.#options.world.closet, packet.kind, packet);
    applyPursePacket(this.#options.world.purse, packet.kind, packet);
    applyCataloguePacket(this.#options.world.catalogue, packet.kind, packet);
    applyContentsPacket(this.#options.world.contents, packet.kind, packet);
    applyFriendsPacket(this.#options.world, packet.kind, packet);
    applyInventoryPacket(this.#options.world.inventory, packet.kind, packet);
    applyTradePacket(this.#options.world.trade, packet.kind, packet);
    applyBadgesPacket(this.#options.world.badges, packet.kind, packet);
    applyAnnouncementsPacket(this.#options.world, packet.kind, packet);
    applyProfilePacket(this.#options.world.profile, packet.kind, packet);
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.world.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
  }

  #requestRoomDetails(roomId: number): void {
    this.#socket.send(encodeRequestRoomDetails({ roomId, entering: 1, forwarding: 0 }));
  }

  #refreshInventory(): void {
    if (this.#options.world.inventory.furniture) this.requestInventory();
  }

  #refreshCatalogue(): void {
    if (this.#options.world.catalogue.nodes) this.catalogue.request();
  }

  #changeStatus(status: SessionStatus): void {
    if (this.#status === 'refused') return;
    this.#status = status;
    this.#options.onStatusChange(status);
  }
}
