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
import { BelongingsCommands } from './belongings-commands.ts';
import { CameraCommands } from './camera-commands.ts';
import { CommunityCommands } from './community-commands.ts';
import { ContentsCommands } from './contents-commands.ts';
import { FigureCommands } from './figure-commands.ts';
import { CompanionCommands } from './companion-commands.ts';
import { FriendCommands } from './friend-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';
import { FurnitureSettingsCommands } from './furniture-settings-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { ModerationCommands } from './moderation-commands.ts';
import { MusicCommands } from './music-commands.ts';
import { NavigatorCommands } from './navigator-commands.ts';
import { OwnershipCommands } from './ownership-commands.ts';
import type { PacketSender } from './packet-sender.ts';
import { PollCommands } from './poll-commands.ts';
import { PreferenceCommands } from './preference-commands.ts';
import { ProfileCommands } from './profile-commands.ts';
import { ProgressCommands } from './progress-commands.ts';
import { RoomReputationCommands } from './room-reputation-commands.ts';
import { SafetyCommands } from './safety-commands.ts';
import { ShopCommands } from './shop-commands.ts';
import { StaffCommands } from './staff-commands.ts';
import { TradeCommands } from './trade-commands.ts';
import { WorkbenchCommands } from './workbench-commands.ts';
import { WiredCommands } from './wired-commands.ts';
import { WiredToolCommands } from './wired-tool-commands.ts';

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
  readonly belongings: BelongingsCommands;
  readonly camera: CameraCommands;
  readonly community: CommunityCommands;
  readonly contents: ContentsCommands;
  readonly figure: FigureCommands;
  readonly companions: CompanionCommands;
  readonly friends: FriendCommands;
  readonly furniture: FurnitureCommands;
  readonly furnitureSettings: FurnitureSettingsCommands;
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
  readonly staff: StaffCommands;
  readonly trade: TradeCommands;
  readonly workbench: WorkbenchCommands;
  readonly wired: WiredCommands;
  readonly wiredTools: WiredToolCommands;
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
    this.belongings = new BelongingsCommands(options.world, send);
    this.camera = new CameraCommands(options.world.camera, send);
    this.contents = new ContentsCommands(options.world, send);
    this.community = new CommunityCommands(options.world, send);
    this.figure = new FigureCommands(send);
    this.companions = new CompanionCommands(options.world, send);
    this.friends = new FriendCommands(options.world, send);
    this.furniture = new FurnitureCommands(options.world.room, send);
    this.furnitureSettings = new FurnitureSettingsCommands(send);
    this.moderation = new ModerationCommands(options.world.room, send);
    this.music = new MusicCommands(options.world.music, send);
    this.navigator = new NavigatorCommands(options.world.navigator, send);
    this.ownership = new OwnershipCommands(options.world, send);
    this.polls = new PollCommands(send);
    this.preferences = new PreferenceCommands(options.world.preferences, send);
    this.profile = new ProfileCommands(send);
    this.progress = new ProgressCommands(options.world.progress, send);
    this.reputation = new RoomReputationCommands(options.world, send);
    this.safety = new SafetyCommands(options.world, send);
    this.shop = new ShopCommands(options.world, send);
    this.staff = new StaffCommands(options.world.staffDesk, send);
    this.trade = new TradeCommands(send);
    this.workbench = new WorkbenchCommands(options.world.contents, send);
    this.wired = new WiredCommands(options.world.wired, send);
    this.wiredTools = new WiredToolCommands(options.world, send);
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
    this.community.forums.countUnread();
    this.preferences.request();
    if (this.#options.firstRoomId > 0) this.enterRoom(this.#options.firstRoomId);
    this.progress.requestEarnings();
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
    if (packet.kind === 'homeRoomChosen') this.#arrive(packet.homeRoomId);
    if (packet.kind === 'groupFounded') this.#showFoundedGroup(packet);
    applyPacket(this.#options.world, packet);
    this.community.follow(packet);
    this.companions.follow(packet);
    this.music.follow(packet.kind);
    this.progress.follow(packet.kind);
    this.wiredTools.follow(packet);
  }

  #arrive(homeRoomId: number): void {
    if (!this.#isArriving) return;
    this.#isArriving = false;
    if (this.#options.firstRoomId === 0 && homeRoomId > 0) this.enterRoom(homeRoomId);
    this.#changeStatus('signedIn');
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.world.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
  }

  #showFoundedGroup({ groupId, roomId }: GroupFoundedPacket): void {
    this.#requestRoomDetails(roomId);
    this.community.groups.open(groupId);
  }

  #requestRoomDetails(roomId: number): void {
    this.#socket.send(encodeRequestRoomDetails({ roomId, entering: 1, forwarding: 0 }));
  }

  #refreshInventory(): void {
    if (this.#options.world.inventory.furniture) this.requestInventory();
  }

  #refreshCatalogue(): void {
    if (this.#options.world.catalogue.nodes) this.shop.catalogue.request();
    if (this.#options.world.warehouse.stock.nodes) this.shop.warehouse.request();
  }

  #changeStatus(status: SessionStatus): void {
    if (this.#status === 'refused') return;
    this.#status = status;
    this.#options.onStatusChange(status);
  }
}
