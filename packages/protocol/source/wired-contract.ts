import { type ExchangeTerms, readExchangeTerms, writeExchangeRule } from './exchange-terms.ts';
import type { PacketReader } from './packet-reader.ts';
import type { PacketWriter } from './packet-writer.ts';

const CONTRACT_KINDS = ['payment', 'trade', 'reward'] as const;
const PLAIN_LAYOUT = 'generic';
const GAME_LAYOUT = 'games';
const GAME_EARNINGS = 11;
const ANY_PAYMENT = 0;
const LISTED_PAYMENTS = 1;

interface ContractDetails {
  readonly text: string;
  readonly hasListedPayments: boolean;
  readonly isForGame: boolean;
  readonly earningSource: number;
  readonly isShownAtOnce: boolean;
}

export interface WiredContract extends ExchangeTerms, ContractDetails {
  readonly furnitureId: number;
  readonly kind: (typeof CONTRACT_KINDS)[number];
}

const PLAIN_DETAILS: ContractDetails = {
  text: '',
  hasListedPayments: true,
  isForGame: false,
  earningSource: GAME_EARNINGS,
  isShownAtOnce: false,
};

export const isGameLayout = (layout: string): boolean => layout === GAME_LAYOUT;

const readDetails = (kind: WiredContract['kind'], reader: PacketReader): Partial<ContractDetails> => {
  if (kind === 'trade') return {};
  if (kind === 'reward') {
    return {
      earningSource: reader.readShort(),
      isShownAtOnce: reader.readBoolean(),
      text: reader.readString(),
    };
  }
  return {
    hasListedPayments: reader.readShort() === LISTED_PAYMENTS,
    text: reader.readString(),
    isForGame: isGameLayout(reader.readString()),
  };
};

export const readWiredContract = (reader: PacketReader): WiredContract => {
  const furnitureId = reader.readInteger();
  const kind = CONTRACT_KINDS[reader.readShort()] ?? 'payment';
  return { furnitureId, kind, ...readExchangeTerms(reader), ...PLAIN_DETAILS, ...readDetails(kind, reader) };
};

const writeTerms = (writer: PacketWriter, { kind, payments, reward }: WiredContract): void => {
  const hasPayments = kind !== 'reward';
  const hasReward = kind !== 'payment';
  writer.writeBoolean(hasPayments);
  if (hasPayments) {
    writer.writeInteger(payments.length);
    for (const payment of payments) writeExchangeRule(writer, payment);
  }
  writer.writeBoolean(hasReward);
  if (hasReward) writeExchangeRule(writer, reward);
};

export const writeWiredContract = (writer: PacketWriter, contract: WiredContract): void => {
  const { earningSource, furnitureId, hasListedPayments, isForGame, isShownAtOnce, kind, text } = contract;
  writer.writeInteger(furnitureId).writeShort(CONTRACT_KINDS.indexOf(kind));
  writeTerms(writer, contract);
  if (kind === 'payment') {
    writer
      .writeShort(hasListedPayments ? LISTED_PAYMENTS : ANY_PAYMENT)
      .writeString(text)
      .writeString(isForGame ? GAME_LAYOUT : PLAIN_LAYOUT);
  }
  if (kind === 'reward') writer.writeShort(earningSource).writeBoolean(isShownAtOnce).writeString(text);
};
