import type { PacketReader } from './packet-reader.ts';

export type LongNumber = number;

const LOW_HALF_SIZE = 2 ** 32;

export const readLongNumber = (reader: PacketReader): LongNumber =>
  reader.readInteger() * LOW_HALF_SIZE + (reader.readInteger() >>> 0);
