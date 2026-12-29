import { type FurnitureType, readFurnitureType } from './furniture-type.ts';
import type { PacketReader } from './packet-reader.ts';

export interface ExchangePart {
  readonly amount: number;
  readonly furniture: FurnitureType | undefined;
}

const CREDITS = 0;

export const readExchangePart = (reader: PacketReader): ExchangePart => {
  const kind = reader.readByte();
  return { amount: reader.readInteger(), furniture: kind === CREDITS ? undefined : readFurnitureType(reader) };
};
