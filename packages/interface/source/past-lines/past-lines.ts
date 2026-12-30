import type { PastSpeech, RoomEntry } from '@volt/world';

export type PastLine = PastSpeech | RoomEntry;

export const asSpeech = (line: PastLine): PastSpeech | undefined => ('speaker' in line ? line : undefined);

export const findMoment = (line: PastLine): number => ('spokenAt' in line ? line.spokenAt : line.enteredAt);

export const listPastLines = (speeches: readonly PastLine[], roomEntries: readonly RoomEntry[]): readonly PastLine[] =>
  [...speeches, ...roomEntries].toSorted((line, other) => findMoment(line) - findMoment(other));
