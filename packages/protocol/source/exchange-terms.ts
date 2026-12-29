import { type ExchangePart, readExchangePart } from './exchange-part.ts';
import type { PacketReader } from './packet-reader.ts';
import type { PacketWriter } from './packet-writer.ts';

type ExchangeRule = readonly ExchangePart[];

export interface ExchangeTerms {
  readonly payments: readonly ExchangeRule[];
  readonly reward: ExchangeRule;
}

const CREDITS = 0;
const FURNITURE = 1;

export const readExchangeRule = (reader: PacketReader): ExchangeRule => reader.readList(readExchangePart);

export const readExchangeTerms = (reader: PacketReader): ExchangeTerms => ({
  payments: reader.readBoolean() ? reader.readList(readExchangeRule) : [],
  reward: reader.readBoolean() ? readExchangeRule(reader) : [],
});

export const writeExchangeRule = (writer: PacketWriter, rule: ExchangeRule): void => {
  writer.writeInteger(rule.length);
  for (const { amount, furniture } of rule) {
    writer.writeByte(furniture ? FURNITURE : CREDITS).writeInteger(amount);
    if (!furniture) continue;
    const { kind, posterId, typeId } = furniture;
    writer
      .writeBoolean(kind === 'wall')
      .writeInteger(typeId)
      .writeString(posterId);
  }
};
