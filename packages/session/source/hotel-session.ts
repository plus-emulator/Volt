import {
  type DoorOpenedPacket,
  encodeAnswerDoorbell,
  encodeClientHello,
  encodeEnterOpenedRoom,
  encodeEnterRoom,
  encodeLeaveRoom,
  encodeLogin,
  encodePong,
  encodeRequestInventory,
  encodeRequestPlayer,
  encodeRequestPurse,
  encodeSearchRooms,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type { Catalogue, Inventory, Navigator, Player, Purse, Room, RoomSearch } from '@volt/world';
import { applyCataloguePacket } from './apply-catalogue-packet.ts';
import { applyInventoryPacket } from './apply-inventory-packet.ts';
import { applyNavigatorPacket } from './apply-navigator-packet.ts';
import { applyPursePacket } from './apply-purse-packet.ts';
import { applyRoomPacket } from './apply-room-packet.ts';
import { AvatarCommands } from './avatar-commands.ts';
import { CatalogueCommands } from './catalogue-commands.ts';
import { FurnitureCommands } from './furniture-commands.ts';

const CLIENT_TYPE = 'HTML5';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;

export type SessionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

export interface HotelWorld {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly navigator: Navigator;
  readonly player: Player;
  readonly purse: Purse;
  readonly catalogue: Catalogue;
}

interface SessionOptions {
  readonly socketUrl: string;
  readonly ticket: string;
  readonly world: HotelWorld;
  readonly onStatusChange: (status: SessionStatus) => void;
}

export class HotelSession {
  readonly avatar: AvatarCommands;
  readonly catalogue: CatalogueCommands;
  readonly furniture: FurnitureCommands;
  readonly #options: SessionOptions;
  readonly #socket: WebSocket;
  readonly #packets = new PacketStream();
  #status: SessionStatus = 'connecting';

  constructor(options: SessionOptions) {
    this.#options = options;
    this.#socket = new WebSocket(options.socketUrl);
    this.avatar = new AvatarCommands((packet) => this.#socket.send(packet));
    this.catalogue = new CatalogueCommands((packet) => this.#socket.send(packet));
    this.furniture = new FurnitureCommands(options.world.room, (packet) => this.#socket.send(packet));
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
    else if (packet.kind === 'playerDescribed') this.#options.world.player.describe(packet);
    else if (packet.kind === 'catalogueChanged') this.#refreshCatalogue();
    else if (packet.kind === 'roomForwarded') this.enterRoom(packet.roomId);
    else this.#apply(packet);
  }

  #apply(packet: IncomingPacket): void {
    if (packet.kind === 'doorOpened') this.#enterOpenedRoom(packet);
    applyRoomPacket(this.#options.world.room, packet.kind, packet);
    applyNavigatorPacket(this.#options.world.navigator, packet.kind, packet);
    applyPursePacket(this.#options.world.purse, packet.kind, packet);
    applyCataloguePacket(this.#options.world.catalogue, packet.kind, packet);
    applyInventoryPacket(this.#options.world.inventory, packet.kind, packet);
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.world.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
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
