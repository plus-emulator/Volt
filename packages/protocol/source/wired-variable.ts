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
  readonly fallbackName: string | undefined;
}

export interface HashedVariable {
  readonly hash: number;
  readonly variable: WiredVariable;
}

const NO_VALUE_NAMES = { valueNames: new Map<number, string>(), fallbackName: undefined };

const readValueName = (reader: PacketReader): readonly [number, string] => [reader.readInteger(), reader.readString()];

const readValueNames = (reader: PacketReader): Pick<WiredVariable, 'valueNames' | 'fallbackName'> => {
  if (!reader.readBoolean()) return NO_VALUE_NAMES;
  const valueNames = new Map(reader.readList(readValueName));
  return { valueNames, fallbackName: reader.readBoolean() ? reader.readString() : undefined };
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
  ...readValueNames(reader),
});

export const readHashedVariable = (reader: PacketReader): HashedVariable => ({
  hash: reader.readInteger(),
  variable: readWiredVariable(reader),
});
