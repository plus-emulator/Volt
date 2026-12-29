import type { PacketReader } from './packet-reader.ts';

export interface ArenaEvent {
  readonly type: number;
  readonly numbers: readonly number[];
}

const NUMBER_COUNTS_BY_TYPE: ReadonlyMap<number, number> = new Map([
  [1, 1],
  [2, 3],
  [3, 3],
  [4, 4],
  [7, 1],
  [8, 5],
  [11, 1],
  [12, 2],
  [100, 3],
]);

export const readArenaEvent = (reader: PacketReader): ArenaEvent => {
  const type = reader.readInteger();
  const numberCount = NUMBER_COUNTS_BY_TYPE.get(type);
  if (numberCount === undefined) throw new RangeError(`Arena event type ${type} is unknown`);
  return { type, numbers: Array.from({ length: numberCount }, () => reader.readInteger()) };
};
