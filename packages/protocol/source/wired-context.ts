import type { PacketReader } from './packet-reader.ts';
import { readWiredVariable, type WiredVariable } from './wired-variable.ts';

interface SharedVariable {
  readonly roomId: number;
  readonly roomName: string;
  readonly variable: WiredVariable;
}

interface MenuItem {
  readonly furnitureId: number;
  readonly buttonId: string;
  readonly isForPlayers: boolean;
}

interface OwnedGroup {
  readonly id: number;
  readonly name: string;
}

interface StackedVariable {
  readonly id: string;
  readonly name: string;
  readonly isPermanent: boolean;
  readonly hasValue: boolean;
}

interface LeaderboardStack {
  readonly rankingId: number;
  readonly x: number;
  readonly y: number;
  readonly variableCount: number;
  readonly variables: readonly StackedVariable[];
}

export interface WiredContext {
  readonly variablesHash?: number;
  readonly roomValue?: number;
  readonly sharedVariables?: readonly SharedVariable[];
  readonly placeholders?: readonly string[];
  readonly groups?: readonly OwnedGroup[];
  readonly inputNames?: readonly string[];
  readonly menuItems?: readonly MenuItem[];
  readonly effectIds?: readonly number[];
  readonly leaderboard?: LeaderboardStack;
}

const readString = (reader: PacketReader): string => reader.readString();
const readInteger = (reader: PacketReader): number => reader.readInteger();

const readHolders = (reader: PacketReader): WiredContext => {
  readWiredVariable(reader);
  reader.readList((holder) => [holder.readInteger(), holder.readInteger()]);
  return {};
};

const readRoomValue = (reader: PacketReader): WiredContext => {
  readWiredVariable(reader);
  return { roomValue: reader.readInteger() };
};

const readSharedVariable = (reader: PacketReader): SharedVariable => ({
  roomId: reader.readInteger(),
  roomName: reader.readString(),
  variable: readWiredVariable(reader),
});

const readStackedVariable = (reader: PacketReader): StackedVariable => {
  const variable = {
    id: reader.readString(),
    name: reader.readString(),
    isPermanent: reader.readBoolean(),
    hasValue: reader.readBoolean(),
  };
  reader.readInteger();
  return variable;
};

const readLeaderboard = (reader: PacketReader): WiredContext => ({
  leaderboard: {
    rankingId: reader.readInteger(),
    x: reader.readInteger(),
    y: reader.readInteger(),
    variableCount: reader.readInteger(),
    variables: reader.readList(readStackedVariable),
  },
});

const readTextNames = (reader: PacketReader): WiredContext => {
  const placeholders = reader.readList(readString);
  reader.readList(readString);
  return { placeholders };
};

const readKeywordTrigger = (reader: PacketReader): WiredContext => {
  reader.readBoolean();
  return {};
};

const readMenuItem = (reader: PacketReader): MenuItem => ({
  furnitureId: reader.readInteger(),
  buttonId: reader.readString(),
  isForPlayers: reader.readBoolean(),
});

const readGroup = (reader: PacketReader): OwnedGroup => ({ id: reader.readInteger(), name: reader.readString() });

const CONTEXT_READERS: ReadonlyMap<number, (reader: PacketReader) => WiredContext> = new Map<
  number,
  (reader: PacketReader) => WiredContext
>([
  [0, (reader) => ({ variablesHash: reader.readInteger() })],
  [1, readHolders],
  [2, readHolders],
  [3, readRoomValue],
  [4, (reader) => ({ sharedVariables: reader.readList(readSharedVariable) })],
  [7, readTextNames],
  [8, readLeaderboard],
  [9, (reader) => ({ groups: reader.readList(readGroup) })],
  [10, (reader) => ({ inputNames: reader.readList(readString) })],
  [11, (reader) => ({ menuItems: reader.readList(readMenuItem) })],
  [12, readKeywordTrigger],
  [13, (reader) => ({ effectIds: reader.readList(readInteger) })],
]);

export const readWiredContext = (reader: PacketReader): WiredContext => {
  const type = reader.readInteger();
  const readContext = CONTEXT_READERS.get(type);
  if (!readContext) throw new RangeError(`Wired context ${type} is unknown`);
  return readContext(reader);
};
