import type { PacketReader } from './packet-reader.ts';

export type OptionalText = string | undefined;

export const readOptionalText = (reader: PacketReader): OptionalText =>
  reader.readBoolean() ? reader.readString() : undefined;
