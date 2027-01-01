import type { IncomingPacket } from './generated/incoming-packets.ts';
import { PacketReader } from './packet-reader.ts';

const HEADER_BYTES = 2;

export const readHeader = (frame: Uint8Array): number =>
  new DataView(frame.buffer, frame.byteOffset, frame.byteLength).getUint16(0);

export const readFrame = (
  frame: Uint8Array,
  readers: ReadonlyMap<number, (reader: PacketReader) => IncomingPacket>,
): IncomingPacket | undefined => readers.get(readHeader(frame))?.(new PacketReader(frame.subarray(HEADER_BYTES)));
