import type { PacketReader } from './packet-reader.ts';

export interface WiredVariable {
  readonly id: string;
  readonly type: number;
  readonly name: string;
  readonly availability: number;
  readonly holder: number;
  readonly isAlwaysAvailable: boolean;
  readonly canBeGiven: boolean;
  readonly hasValue: boolean;
  readonly canBeWritten: boolean;
  readonly canBeIntercepted: boolean;
  readonly isHidden: boolean;
  readonly isLimitedToStack: boolean;
  readonly hasCreationTime: boolean;
  readonly hasUpdateTime: boolean;
  readonly valueNames: ReadonlyMap<number, string>;
}

export interface HashedVariable {
  readonly hash: number;
  readonly variable: WiredVariable;
}

const NO_VALUE_NAMES: ReadonlyMap<number, string> = new Map();

const readValueName = (reader: PacketReader): readonly [number, string] => [reader.readInteger(), reader.readString()];

const readValueNames = (reader: PacketReader): ReadonlyMap<number, string> => {
  const names = new Map(reader.readList(readValueName));
  if (reader.readBoolean()) reader.readString();
  return names;
};

export const readWiredVariable = (reader: PacketReader): WiredVariable => ({
  id: reader.readString(),
  type: reader.readInteger(),
  name: reader.readString(),
  availability: reader.readInteger(),
  holder: reader.readInteger(),
  isAlwaysAvailable: reader.readBoolean(),
  canBeGiven: reader.readBoolean(),
  hasValue: reader.readBoolean(),
  canBeWritten: reader.readBoolean(),
  canBeIntercepted: reader.readBoolean(),
  isHidden: reader.readBoolean(),
  isLimitedToStack: reader.readBoolean(),
  hasCreationTime: reader.readBoolean(),
  hasUpdateTime: reader.readBoolean(),
  valueNames: reader.readBoolean() ? readValueNames(reader) : NO_VALUE_NAMES,
});

export const readHashedVariable = (reader: PacketReader): HashedVariable => ({
  hash: reader.readInteger(),
  variable: readWiredVariable(reader),
});
