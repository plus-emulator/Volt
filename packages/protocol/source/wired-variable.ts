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
  readonly valueNames: readonly string[] | undefined;
}

export interface HashedVariable {
  readonly hash: number;
  readonly variable: WiredVariable;
}

const readValueName = (reader: PacketReader): string => {
  reader.readInteger();
  return reader.readString();
};

const readValueNames = (reader: PacketReader): readonly string[] => {
  const names = reader.readList(readValueName);
  return reader.readBoolean() ? [...names, reader.readString()] : names;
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
  valueNames: reader.readBoolean() ? readValueNames(reader) : undefined,
});

export const readHashedVariable = (reader: PacketReader): HashedVariable => ({
  hash: reader.readInteger(),
  variable: readWiredVariable(reader),
});
