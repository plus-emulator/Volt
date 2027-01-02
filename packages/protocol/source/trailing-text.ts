import type { PacketReader } from './packet-reader.ts';

export type TrailingText = string;

export const readTrailingText = (reader: PacketReader): TrailingText =>
  reader.remainingBytes === 0 ? '' : reader.readString();
