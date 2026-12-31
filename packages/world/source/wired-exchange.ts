import type { FurnitureReference } from './furniture.ts';
import type { OwnedFurniture } from './inventory.ts';
import type { TradeSide } from './trade.ts';

export interface FurnitureType {
  readonly kind: FurnitureReference['kind'];
  readonly typeId: number;
  readonly posterId: string;
}

export interface ExchangePart {
  readonly amount: number;
  readonly furniture: FurnitureType | undefined;
}

export type ExchangeRule = readonly ExchangePart[];

export interface ExchangeTerms {
  readonly payments: readonly ExchangeRule[];
  readonly reward: ExchangeRule;
}

export interface WiredContract extends ExchangeTerms {
  readonly furnitureId: number;
  readonly kind: 'payment' | 'trade' | 'reward';
  readonly text: string;
  readonly hasListedPayments: boolean;
  readonly isForGame: boolean;
  readonly earningSource: number;
  readonly isShownAtOnce: boolean;
}

export interface WiredTradeTerms extends ExchangeTerms {
  readonly accepted: 'credits' | 'furniture' | 'anything' | 'payments';
  readonly text: string;
  readonly isForGame: boolean;
  readonly repetition: 'once' | 'exactly' | 'upTo';
  readonly mostTimes: number;
}

export interface WiredTrade {
  readonly terms: WiredTradeTerms;
  readonly hasOpenTerms: boolean;
  readonly isReplacement: boolean;
  readonly endsAt: number | undefined;
  readonly given: TradeSide;
  readonly received: TradeSide;
  readonly canAccept: boolean;
  readonly times: number;
}

export interface TransactionReward {
  readonly parts: ExchangeRule;
  readonly text: string;
  readonly isShownAtOnce: boolean;
}

export interface WiredTransaction {
  readonly id: number;
  readonly origin: number;
  readonly accountId: number;
  readonly playerName: string;
  readonly time: string;
  readonly chestCount: number;
  readonly takenFurniture: number;
  readonly storedFurniture: number;
  readonly takenCredits: number;
  readonly storedCredits: number;
}

export interface TransactionPage {
  readonly chestId: number | undefined;
  readonly total: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly transactions: readonly WiredTransaction[];
}

export const MOST_PAYMENTS = 3;
export const MOST_PARTS = 5;
export const MOST_FURNITURE_IN_PART = 500;
export const MOST_CREDITS_IN_PART = 100_000;
export const LONGEST_PAYMENT_TEXT = 60;
export const LONGEST_REWARD_TEXT = 200;

const POSTER_TYPE = 1;

export const findFurnitureType = ({ kind, state, typeId }: OwnedFurniture): FurnitureType => ({
  kind,
  typeId,
  posterId: kind === 'wall' && typeId === POSTER_TYPE ? state : '',
});

const isSameType = (first: FurnitureType, second: FurnitureType): boolean =>
  first.kind === second.kind && first.typeId === second.typeId && first.posterId === second.posterId;

export const canPayWith = (
  { accepted, payments }: WiredTradeTerms,
  owned: OwnedFurniture,
  isWorthCredits: boolean,
): boolean => {
  if (accepted === 'anything') return true;
  if (accepted !== 'payments') return isWorthCredits === (accepted === 'credits');
  const type = findFurnitureType(owned);
  return payments
    .flat()
    .some(({ furniture }) => (furniture ? !isWorthCredits && isSameType(furniture, type) : isWorthCredits));
};

const hasParts = (rule: ExchangeRule): boolean => rule.length > 0;

export const isContractComplete = ({ hasListedPayments, kind, payments, reward }: WiredContract): boolean => {
  const needsPayment = kind === 'trade' || (kind === 'payment' && hasListedPayments);
  return (!needsPayment || payments.some(hasParts)) && (kind === 'payment' || hasParts(reward));
};
