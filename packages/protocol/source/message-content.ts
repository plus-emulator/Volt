import type { PacketReader } from './packet-reader.ts';

const HABBICON_CONTENT = 1;

export interface MessageContent {
  readonly text: string;
  readonly habbiconId: number;
}

export const readMessageContent = (reader: PacketReader): MessageContent =>
  reader.readInteger() === HABBICON_CONTENT
    ? { text: '', habbiconId: reader.readInteger() }
    : { text: reader.readString(), habbiconId: 0 };
