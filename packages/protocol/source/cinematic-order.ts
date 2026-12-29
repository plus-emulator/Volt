import type { PacketReader } from './packet-reader.ts';

export interface CinematicOrder {
  readonly code: number;
  readonly numbers: readonly number[];
  readonly text: string;
}

const SPEECH_CODE = 80;

export const readCinematicOrder = (reader: PacketReader): CinematicOrder => {
  const code = reader.readInteger();
  const numbers = reader.readList((entry) => entry.readInteger());
  return { code, numbers, text: code === SPEECH_CODE ? reader.readString() : '' };
};
