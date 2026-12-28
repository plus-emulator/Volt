import type { PacketReader } from './packet-reader.ts';

interface StackingChange {
  readonly x: number;
  readonly y: number;
  readonly stackingCode: number;
}

export type StackingChanges = readonly StackingChange[];

export const readStackingChanges = (reader: PacketReader): StackingChanges =>
  Array.from({ length: reader.readByte() }, () => ({
    x: reader.readByte(),
    y: reader.readByte(),
    stackingCode: reader.readShort(),
  }));
