import type { PacketReader } from './packet-reader.ts';

const BOOLEAN_CONTEXT = 0;
const NUMBER_CONTEXT = 1;

interface ChatRecordLine {
  readonly time: string;
  readonly accountId: number;
  readonly playerName: string;
  readonly text: string;
  readonly isHighlighted: boolean;
}

export interface ChatRecord {
  readonly roomId: number;
  readonly roomName: string;
  readonly lines: readonly ChatRecordLine[];
}

const readShortList = <Entry>(reader: PacketReader, readEntry: () => Entry): readonly Entry[] =>
  Array.from({ length: reader.readShort() }, readEntry);

const readContextValue = (reader: PacketReader): string => {
  const type = reader.readByte();
  if (type === BOOLEAN_CONTEXT) return String(reader.readBoolean());
  return type === NUMBER_CONTEXT ? String(reader.readInteger()) : reader.readString();
};

export const readChatRecord = (reader: PacketReader): ChatRecord => {
  reader.readByte();
  const context = new Map(readShortList(reader, () => [reader.readString(), readContextValue(reader)] as const));
  return {
    roomId: Number(context.get('roomId') ?? 0),
    roomName: context.get('roomName') ?? '',
    lines: readShortList(reader, () => ({
      time: reader.readString(),
      accountId: reader.readInteger(),
      playerName: reader.readString(),
      text: reader.readString(),
      isHighlighted: reader.readBoolean(),
    })),
  };
};
