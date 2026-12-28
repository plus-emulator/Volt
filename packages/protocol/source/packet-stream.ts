import type { IncomingPacket } from './generated/incoming-packets.ts';
import { INCOMING_PACKET_READERS } from './generated/incoming-readers.ts';
import { PacketReader } from './packet-reader.ts';

const SIZE_BYTES = 4;
const HEADER_BYTES = 2;

const joinBytes = (first: Uint8Array, second: Uint8Array): Uint8Array => {
  if (first.byteLength === 0) return second;
  const joined = new Uint8Array(first.byteLength + second.byteLength);
  joined.set(first);
  joined.set(second, first.byteLength);
  return joined;
};

const decodePacket = (frame: Uint8Array): IncomingPacket | undefined => {
  const header = new DataView(frame.buffer, frame.byteOffset, HEADER_BYTES).getUint16(0);
  return INCOMING_PACKET_READERS.get(header)?.(new PacketReader(frame.subarray(HEADER_BYTES)));
};

export class PacketStream {
  #pendingBytes: Uint8Array = new Uint8Array();

  *decode(chunk: Uint8Array): Generator<IncomingPacket> {
    const bytes = joinBytes(this.#pendingBytes, chunk);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let position = 0;
    while (position + SIZE_BYTES <= bytes.byteLength) {
      const start = position + SIZE_BYTES;
      const end = start + view.getUint32(position);
      if (end > bytes.byteLength) break;
      position = end;
      const packet = decodePacket(bytes.subarray(start, end));
      if (packet) yield packet;
    }
    this.#pendingBytes = bytes.slice(position);
  }
}
