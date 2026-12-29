import { type LongNumber, readLongNumber } from './long-number.ts';
import type { PacketReader } from './packet-reader.ts';

export interface PictureOption {
  readonly name: string;
  readonly value: string;
}

export interface PictureValue {
  readonly name: string;
  readonly isFirst: boolean;
  readonly isForAvatar: boolean;
  readonly holderId: number;
  readonly value: LongNumber;
  readonly range: readonly LongNumber[];
  readonly options: readonly PictureOption[];
}

export const readPictureOption = (reader: PacketReader): PictureOption => ({
  name: reader.readString(),
  value: reader.readString(),
});

export const readPictureValue = (reader: PacketReader): PictureValue => ({
  name: reader.readString(),
  isFirst: reader.readBoolean(),
  isForAvatar: reader.readBoolean(),
  holderId: reader.readInteger(),
  value: readLongNumber(reader),
  range: reader.readBoolean() ? [readLongNumber(reader), readLongNumber(reader)] : [],
  options: reader.readList(readPictureOption),
});
