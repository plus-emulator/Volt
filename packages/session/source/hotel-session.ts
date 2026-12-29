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
  encodeSendPluginMessage,
  type GroupFoundedPacket,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type { PluginMessage, RoomSearch } from '@volt/world';
import { applyPacket } from './apply-packet.ts';
import { AvatarCommands } from './avatar-commands.ts';
import { BadgeCommands } from './badge-commands.ts';
import { CatalogueCommands } from './catalogue-commands.ts';
import { ContentsCommands } from './contents-commands.ts';
import { FigureCommands } from './figure-commands.ts';
import { CompanionCommands } from './companion-commands.ts';
import { FriendCommands } from './friend-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';
import { GroupCommands } from './group-commands.ts';
import { FurnitureSettingsCommands } from './furniture-settings-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { MemberCommands } from './member-commands.ts';
import { ModerationCommands } from './moderation-commands.ts';
import { MusicCommands } from './music-commands.ts';
import { NavigatorCommands } from './navigator-commands.ts';
import { OwnershipCommands } from './ownership-commands.ts';
import { PreferenceCommands } from './preference-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { ProgressCommands } from './progress-commands.ts';
import { TradeCommands } from './trade-commands.ts';
import { WarehouseCommands } from './warehouse-commands.ts';
import { WorkbenchCommands } from './workbench-commands.ts';
import { WiredCommands } from './wired-commands.ts';

const CLIENT_TYPE = 'HTML5';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;

export type SessionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

interface SessionOptions {
  readonly socketUrl: string;
  readonly ticket: string;
  readonly firstRoomId: number;
  readonly world: HotelWorld;
  readonly onStatusChange: (status: SessionStatus) => void;
}

export class HotelSession {
  readonly avatar: AvatarCommands;
  readonly badges: BadgeCommands;
  readonly catalogue: CatalogueCommands;
  readonly contents: ContentsCommands;
  readonly figure: FigureCommands;
  readonly companions: CompanionCommands;
  readonly friends: FriendCommands;
  readonly furniture: FurnitureCommands;
  readonly groups: GroupCommands;
  readonly members: MemberCommands;
  readonly furnitureSettings: FurnitureSettingsCommands;
  readonly moderation: ModerationCommands;
  readonly music: MusicCommands;
  readonly navigator: NavigatorCommands;
  readonly ownership: OwnershipCommands;
  readonly preferences: PreferenceCommands;
  readonly profile: ProfileCommands;
  readonly progress: ProgressCommands;
  readonly trade: TradeCommands;
  readonly warehouse: WarehouseCommands;
  readonly workbench: WorkbenchCommands;
  readonly wired: WiredCommands;
  readonly #options: SessionOptions;
  readonly #socket: WebSocket;
  readonly #packets = new PacketStream();
  #status: SessionStatus = 'connecting';
  #isArriving = true;

  constructor(options: SessionOptions) {
    this.#options = options;
    this.#socket = new WebSocket(options.socketUrl);
    this.avatar = new AvatarCommands(options.world.player, (packet) => this.#socket.send(packet));
    this.badges = new BadgeCommands((packet) => this.#socket.send(packet));
    this.catalogue = new CatalogueCommands((packet) => this.#socket.send(packet));
    this.contents = new ContentsCommands(options.world.contents, (packet) => this.#socket.send(packet));
    this.figure = new FigureCommands((packet) => this.#socket.send(packet));
    this.companions = new CompanionCommands(options.world, (packet) => this.#socket.send(packet));
    this.friends = new FriendCommands(options.world, (packet) => this.#socket.send(packet));
    this.furniture = new FurnitureCommands(options.world.room, (packet) => this.#socket.send(packet));
    this.groups = new GroupCommands(options.world, (packet) => this.#socket.send(packet));
    this.members = new MemberCommands(options.world.openGroup, (packet) => this.#socket.send(packet));
    this.furnitureSettings = new FurnitureSettingsCommands((packet) => this.#socket.send(packet));
    this.moderation = new ModerationCommands(options.world.room, (packet) => this.#socket.send(packet));
    this.music = new MusicCommands(options.world.music, (packet) => this.#socket.send(packet));
    this.navigator = new NavigatorCommands((packet) => this.#socket.send(packet));
    this.ownership = new OwnershipCommands(options.world, (packet) => this.#socket.send(packet));
    this.preferences = new PreferenceCommands(options.world.preferences, (packet) => this.#socket.send(packet));
    this.profile = new ProfileCommands((packet) => this.#socket.send(packet));
    this.progress = new ProgressCommands(options.world.progress, (packet) => this.#socket.send(packet));
    this.trade = new TradeCommands((packet) => this.#socket.send(packet));
    this.warehouse = new WarehouseCommands(options.world.warehouse, (packet) => this.#socket.send(packet));
    this.workbench = new WorkbenchCommands(options.world.contents, (packet) => this.#socket.send(packet));
    this.wired = new WiredCommands(options.world.wired, (packet) => this.#socket.send(packet));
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

  sendPluginMessage(message: PluginMessage): void {
    this.#socket.send(encodeSendPluginMessage(message));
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
    this.preferences.request();
    if (this.#options.firstRoomId > 0) this.enterRoom(this.#options.firstRoomId);
    this.progress.requestEarnings();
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
    if (packet.kind === 'pluginMessageReceived') this.#options.world.pluginMessages.receive(packet);
    if (packet.kind === 'petGainedExperience') this.companions.refreshCondition(packet.petId);
    if (packet.kind === 'homeRoomChosen') this.#arriveAtHome(packet.homeRoomId);
    if (packet.kind === 'groupFounded') this.#showFoundedGroup(packet);
    applyPacket(this.#options.world, packet);
    this.groups.follow(packet.kind);
    this.members.follow(packet.kind);
    this.music.follow(packet.kind);
    this.progress.follow(packet.kind);
  }

  #arriveAtHome(homeRoomId: number): void {
    const canGoHome = this.#isArriving && this.#options.firstRoomId === 0 && homeRoomId > 0;
    this.#isArriving = false;
    if (canGoHome) this.enterRoom(homeRoomId);
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.world.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
  }

  #showFoundedGroup({ groupId, roomId }: GroupFoundedPacket): void {
    this.#requestRoomDetails(roomId);
    this.groups.open(groupId);
  }

  #requestRoomDetails(roomId: number): void {
    this.#socket.send(encodeRequestRoomDetails({ roomId, entering: 1, forwarding: 0 }));
  }

  #refreshInventory(): void {
    if (this.#options.world.inventory.furniture) this.requestInventory();
  }

  #refreshCatalogue(): void {
    if (this.#options.world.catalogue.nodes) this.catalogue.request();
    if (this.#options.world.warehouse.stock.nodes) this.warehouse.request();
  }

  #changeStatus(status: SessionStatus): void {
    if (this.#status === 'refused') return;
    this.#status = status;
    this.#options.onStatusChange(status);
  }
}
