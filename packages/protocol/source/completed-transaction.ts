import type { ExchangePart } from './exchange-part.ts';
import { readExchangeRule } from './exchange-terms.ts';
import type { PacketReader } from './packet-reader.ts';

export interface CompletedTransaction {
  readonly type: number;
  readonly reward: TransactionReward | undefined;
}

interface TransactionReward {
  readonly parts: readonly ExchangePart[];
  readonly text: string;
  readonly isShownAtOnce: boolean;
}

const REWARD = 2;

const readReward = (reader: PacketReader): TransactionReward => ({
  parts: readExchangeRule(reader),
  text: reader.readString(),
  isShownAtOnce: reader.readBoolean(),
});

export const readCompletedTransaction = (reader: PacketReader): CompletedTransaction => {
  const type = reader.readInteger();
  return { type, reward: type === REWARD ? readReward(reader) : undefined };
};
