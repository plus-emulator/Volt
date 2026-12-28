import {
  type DoorOpenedPacket,
  encodeApplyDecoration,
  encodeClientHello,
  encodeEnterOpenedRoom,
  encodeEnterRoom,
  encodeLeaveRoom,
  encodeLogin,
  encodeMoveFurniture,
  encodeMoveWallFurniture,
  encodePickUpFurniture,
  encodePlaceFurniture,
  encodePong,
  encodeRequestInventory,
  encodeSay,
  encodeSearchRooms,
  encodeShout,
  encodeStartTyping,
  encodeStopTyping,
  encodeUseFurniture,
  encodeUseWallFurniture,
  encodeWalk,
  encodeWhisper,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type {
  FloorFurniture,
  FurnitureReference,
  Inventory,
  Navigator,
  Room,
  RoomSearch,
  Speech,
  Tile,
  WallFurniture,
} from '@volt/world';
import { applyInventoryPacket } from './apply-inventory-packet.ts';
import { applyNavigatorPacket } from './apply-navigator-packet.ts';
import { applyRoomPacket } from './apply-room-packet.ts';
import { writeWallPosition } from './wall-spot.ts';

const CLIENT_TYPE = 'HTML5';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;
const NO_TRACKING_ID = -1;
const DEFAULT_CHAT_STYLE = 0;
const PICKUP_CATEGORIES = { floor: 2, wall: 1 } as const;

export type SessionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

interface SessionOptions {
  readonly socketUrl: string;
  readonly ticket: string;
  readonly room: Room;
  readonly inventory: Inventory;
  readonly navigator: Navigator;
  readonly onStatusChange: (status: SessionStatus) => void;
}

export class HotelSession {
  readonly #options: SessionOptions;
  readonly #socket: WebSocket;
  readonly #packets = new PacketStream();
  #status: SessionStatus = 'connecting';

  constructor(options: SessionOptions) {
    this.#options = options;
    this.#socket = new WebSocket(options.socketUrl);
    this.#socket.binaryType = 'arraybuffer';
    this.#socket.addEventListener('open', () => this.#signIn());
    this.#socket.addEventListener('message', ({ data: chunk }: MessageEvent<ArrayBuffer>) => this.#receive(chunk));
    this.#socket.addEventListener('close', () => this.#changeStatus('closed'));
  }

  enterRoom(roomId: number, password = ''): void {
    this.#options.room.startEntry(roomId);
    this.#socket.send(encodeEnterRoom({ roomId, password }));
  }

  leaveRoom(): void {
    this.#options.room.leave();
    this.#socket.send(encodeLeaveRoom());
  }

  searchRooms({ category, query }: RoomSearch): void {
    this.#socket.send(encodeSearchRooms({ category, query }));
  }

  walkTo({ x, y }: Tile): void {
    this.#socket.send(encodeWalk({ x, y }));
  }

  speak(text: string, volume: Speech['volume']): void {
    const style = DEFAULT_CHAT_STYLE;
    if (volume === 'talk') this.#socket.send(encodeSay({ text, style, trackingId: NO_TRACKING_ID }));
    else this.#socket.send(volume === 'shout' ? encodeShout({ text, style }) : encodeWhisper({ text, style }));
  }

  showTyping(isTyping: boolean): void {
    this.#socket.send(isTyping ? encodeStartTyping() : encodeStopTyping());
  }

  useFurniture({ id, kind }: FurnitureReference): void {
    const use = { furnitureId: id, parameter: 0 };
    this.#socket.send(kind === 'floor' ? encodeUseFurniture(use) : encodeUseWallFurniture(use));
  }

  placeFloorFurniture({ id, position, rotation }: FloorFurniture): void {
    this.#socket.send(encodePlaceFurniture({ placement: `${id} ${position.x} ${position.y} ${rotation}` }));
  }

  moveFloorFurniture(furniture: FloorFurniture): void {
    const { id, position, rotation } = furniture;
    this.#options.room.placeFloorFurniture(furniture);
    this.#socket.send(encodeMoveFurniture({ furnitureId: id, x: position.x, y: position.y, rotation }));
  }

  hangWallFurniture({ id, spot }: WallFurniture): void {
    this.#socket.send(encodePlaceFurniture({ placement: `${id} ${writeWallPosition(spot)}` }));
  }

  moveWallFurniture(furniture: WallFurniture): void {
    this.#options.room.placeWallFurniture(furniture);
    this.#socket.send(
      encodeMoveWallFurniture({ furnitureId: furniture.id, wallPosition: writeWallPosition(furniture.spot) }),
    );
  }

  decorateRoom(furnitureId: number): void {
    this.#socket.send(encodeApplyDecoration({ furnitureId }));
  }

  pickUpFurniture({ id, kind }: FurnitureReference): void {
    this.#socket.send(encodePickUpFurniture({ category: PICKUP_CATEGORIES[kind], furnitureId: id }));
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

  #receive(chunk: ArrayBuffer): void {
    for (const packet of this.#packets.decode(new Uint8Array(chunk))) this.#handle(packet);
  }

  #handle(packet: IncomingPacket): void {
    if (packet.kind === 'ping') this.#socket.send(encodePong());
    else if (packet.kind === 'loginAccepted') this.#changeStatus('signedIn');
    else if (packet.kind === 'loginRefused') this.#changeStatus('refused');
    else if (packet.kind === 'inventoryOutdated') this.#refreshInventory();
    else if (packet.kind === 'roomForwarded') this.enterRoom(packet.roomId);
    else if (packet.kind === 'doorOpened') this.#enterOpenedRoom(packet);
    else this.#apply(packet);
  }

  #apply(packet: IncomingPacket): void {
    applyRoomPacket(this.#options.room, packet.kind, packet);
    applyNavigatorPacket(this.#options.navigator, packet.kind, packet);
    applyInventoryPacket(this.#options.inventory, packet.kind, packet);
  }

  #enterOpenedRoom({ playerName, roomId }: DoorOpenedPacket): void {
    const isStillWaiting = this.#options.room.visit.phase === 'waitingAtDoor';
    if (playerName === '' && isStillWaiting) this.#socket.send(encodeEnterOpenedRoom({ roomId }));
  }

  #refreshInventory(): void {
    if (this.#options.inventory.furniture) this.requestInventory();
  }

  #changeStatus(status: SessionStatus): void {
    if (this.#status === 'refused') return;
    this.#status = status;
    this.#options.onStatusChange(status);
  }
}
