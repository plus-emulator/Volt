import {
  type DoorOpenedPacket,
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
  encodeSendPluginMessage,
  type GroupFoundedPacket,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type { PluginMessage } from '@volt/world';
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
import type { PacketSender } from './packet-sender.ts';
import { PreferenceCommands } from './preference-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { ProgressCommands } from './progress-commands.ts';
import { SafetyCommands } from './safety-commands.ts';
import { StaffCommands } from './staff-commands.ts';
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
  readonly safety: SafetyCommands;
  readonly staff: StaffCommands;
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
    const send: PacketSender = (packet) => this.#socket.send(packet);
    this.avatar = new AvatarCommands(options.world.player, send);
    this.badges = new BadgeCommands(send);
    this.catalogue = new CatalogueCommands(send);
    this.contents = new ContentsCommands(options.world.contents, send);
    this.figure = new FigureCommands(send);
    this.companions = new CompanionCommands(options.world, send);
    this.friends = new FriendCommands(options.world, send);
    this.furniture = new FurnitureCommands(options.world.room, send);
    this.groups = new GroupCommands(options.world, send);
    this.members = new MemberCommands(options.world.openGroup, send);
    this.furnitureSettings = new FurnitureSettingsCommands(send);
    this.moderation = new ModerationCommands(options.world.room, send);
    this.music = new MusicCommands(options.world.music, send);
    this.navigator = new NavigatorCommands(send);
    this.ownership = new OwnershipCommands(options.world, send);
    this.preferences = new PreferenceCommands(options.world.preferences, send);
    this.profile = new ProfileCommands(send);
    this.progress = new ProgressCommands(options.world.progress, send);
    this.safety = new SafetyCommands(options.world, send);
    this.staff = new StaffCommands(options.world.staffDesk, send);
    this.trade = new TradeCommands(send);
    this.warehouse = new WarehouseCommands(options.world.warehouse, send);
    this.workbench = new WorkbenchCommands(options.world.contents, send);
    this.wired = new WiredCommands(options.world.wired, send);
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
    this.safety.requestBlocked();
    this.friends.requestEverything();
    this.preferences.request();
    if (this.#options.firstRoomId > 0) this.enterRoom(this.#options.firstRoomId);
    this.progress.requestEarnings();
    this.#changeStatus('signedIn');
  }

  #receive(chunk: ArrayBuffer): void {
    for (const packet of this.#packets.decode(new Uint8Array(chunk))) {
      if (!this.#isBlockedName(packet)) this.#handle(packet);
    }
  }

  #isBlockedName(packet: IncomingPacket): boolean {
    if (packet.kind !== 'profileOpened') return false;
    return this.#options.world.blockList.takeAwaitedName({ id: packet.accountId, name: packet.name });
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
