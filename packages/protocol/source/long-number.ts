import type { PacketReader } from './packet-reader.ts';

export type LongNumber = bigint;

const LOW_HALF_BITS = 32n;

export const readLongNumber = (reader: PacketReader): LongNumber =>
  (BigInt(reader.readInteger()) << LOW_HALF_BITS) | BigInt(reader.readInteger() >>> 0);
