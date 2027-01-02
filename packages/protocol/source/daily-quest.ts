import type { PacketReader } from './packet-reader.ts';
import { type Quest, readQuest } from './quest.ts';

interface OfferedQuest {
  readonly quest: Quest;
  readonly easyCount: number;
  readonly hardCount: number;
}

export type DailyQuest = OfferedQuest | undefined;

export const readDailyQuest = (reader: PacketReader): DailyQuest =>
  reader.readBoolean()
    ? { quest: readQuest(reader), easyCount: reader.readInteger(), hardCount: reader.readInteger() }
    : undefined;
