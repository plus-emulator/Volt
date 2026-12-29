import { type ExchangeTerms, readExchangeTerms } from './exchange-terms.ts';
import type { PacketReader } from './packet-reader.ts';
import { isGameLayout } from './wired-contract.ts';

export interface WiredTradeTerms extends ExchangeTerms {
  readonly accepted: 'credits' | 'furniture' | 'anything' | 'payments';
  readonly text: string;
  readonly isForGame: boolean;
  readonly repetition: 'once' | 'exactly' | 'upTo';
  readonly mostTimes: number;
}

const ANY_ACCEPTED = ['credits', 'furniture', 'anything'] as const;
const LISTED_PAYMENTS = 4;
const REPETITIONS = ['once', 'exactly', 'upTo'] as const;

export const readWiredTradeTerms = (reader: PacketReader): WiredTradeTerms => {
  const requirement = reader.readInteger();
  const purpose = { text: reader.readString(), isForGame: isGameLayout(reader.readString()) };
  if (requirement !== LISTED_PAYMENTS) {
    const accepted = ANY_ACCEPTED[requirement] ?? 'anything';
    return { ...purpose, accepted, payments: [], reward: [], repetition: 'once', mostTimes: 1 };
  }
  const terms = readExchangeTerms(reader);
  const repetition = REPETITIONS[reader.readInteger()] ?? 'once';
  const mostTimes = repetition === 'once' ? 1 : reader.readInteger();
  return { ...purpose, ...terms, accepted: 'payments', repetition, mostTimes };
};
