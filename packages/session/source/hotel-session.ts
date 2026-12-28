import {
  encodeClientHello,
  encodeEnterRoom,
  encodeLogin,
  encodeMoveFurniture,
  encodePickUpFurniture,
  encodePlaceFurniture,
  encodePong,
  encodeRequestInventory,
  encodeSay,
  encodeShout,
  encodeStartTyping,
  encodeStopTyping,
  encodeUseFurniture,
  encodeWalk,
  encodeWhisper,
  type IncomingPacket,
  PacketStream,
  PROTOCOL_BUILD,
} from '@volt/protocol';
import type { FloorFurniture, Inventory, Room, Speech, Tile } from '@volt/world';
import { applyInventoryPacket } from './apply-inventory-packet.ts';
import { applyRoomPacket } from './apply-room-packet.ts';

const CLIENT_TYPE = 'HTML5';
const BROWSER_PLATFORM = 2;
const BROWSER_DEVICE = 1;
const NO_TRACKING_ID = -1;
const DEFAULT_CHAT_STYLE = 0;
const FLOOR_CATEGORY = 2;

export type SessionStatus = 'connecting' | 'signedIn' | 'refused' | 'closed';

interface SessionOptions {
  readonly socketUrl: string;
  readonly ticket: string;
  readonly room: Room;
  readonly inventory: Inventory;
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
    this.#socket.send(encodeEnterRoom({ roomId, password }));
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

  useFurniture(furnitureId: number): void {
    this.#socket.send(encodeUseFurniture({ furnitureId, parameter: 0 }));
  }

  placeFurniture({ id, position, rotation }: FloorFurniture): void {
    this.#socket.send(encodePlaceFurniture({ placement: `${id} ${position.x} ${position.y} ${rotation}` }));
  }

  moveFurniture(furniture: FloorFurniture): void {
    const { id, position, rotation } = furniture;
    this.#options.room.placeFloorFurniture(furniture);
    this.#socket.send(encodeMoveFurniture({ furnitureId: id, x: position.x, y: position.y, rotation }));
  }

  pickUpFurniture(furnitureId: number): void {
    this.#socket.send(encodePickUpFurniture({ category: FLOOR_CATEGORY, furnitureId }));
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
    else this.#apply(packet);
  }

  #apply(packet: IncomingPacket): void {
    applyRoomPacket(this.#options.room, packet.kind, packet);
    applyInventoryPacket(this.#options.inventory, packet.kind, packet);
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
