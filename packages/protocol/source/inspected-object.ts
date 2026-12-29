import type { PacketReader } from './packet-reader.ts';

export interface InspectedObject {
  readonly holder: number;
  readonly objectId: number;
  readonly values: ReadonlyMap<string, number>;
  readonly boxIds: readonly number[];
}

const FURNITURE_HOLDER = 0;
const ROOM_HOLDER = -10;

const readValue = (reader: PacketReader): readonly [string, number] => [reader.readString(), reader.readInteger()];

export const readInspectedObject = (reader: PacketReader): InspectedObject => {
  const holder = reader.readInteger();
  return {
    holder,
    objectId: holder === ROOM_HOLDER ? 0 : reader.readInteger(),
    values: new Map(reader.readList(readValue)),
    boxIds: holder === FURNITURE_HOLDER ? reader.readList((entry) => entry.readInteger()) : [],
  };
};
