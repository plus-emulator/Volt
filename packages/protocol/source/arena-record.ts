import type { PacketReader } from './packet-reader.ts';

export interface ArenaRecord {
  readonly numbers: readonly number[];
  readonly texts: readonly string[];
}

interface RecordLength {
  readonly numberCount: number;
  readonly textCount: number;
}

const LENGTHS_BY_TYPE: ReadonlyMap<number, RecordLength> = new Map([
  [1, { numberCount: 10, textCount: 0 }],
  [2, { numberCount: 8, textCount: 0 }],
  [3, { numberCount: 6, textCount: 0 }],
  [4, { numberCount: 7, textCount: 0 }],
  [5, { numberCount: 18, textCount: 4 }],
]);

export const readArenaRecord = (reader: PacketReader): ArenaRecord => {
  const type = reader.readInteger();
  const length = LENGTHS_BY_TYPE.get(type);
  if (!length) throw new RangeError(`Arena object type ${type} is unknown`);
  return {
    numbers: [type, ...Array.from({ length: length.numberCount }, () => reader.readInteger())],
    texts: Array.from({ length: length.textCount }, () => reader.readString()),
  };
};
