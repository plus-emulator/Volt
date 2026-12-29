import {
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isMissingOr,
  isNumber,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface BuyGoldPassRequest {
  readonly price: Price;
}

export interface BuyLevelRequest {
  readonly level: number;
  readonly price: Price;
}

export interface ClaimRequest {
  readonly level: number;
  readonly track?: PassTrack;
}

export interface ClaimResult {
  readonly ok: boolean;
  readonly error?: string;
}

export type PassTrack = 'Free' | 'Gold';

export interface Price {
  readonly currency: number;
  readonly amount: number;
}

export interface PurchaseResult {
  readonly ok: boolean;
  readonly error?: string;
}

export interface RewardView {
  readonly kind: string;
  readonly amount: number;
  readonly furniClientId: number;
  readonly wallFurni: boolean;
  readonly badge: string;
}

export interface SeasonMessage {
  readonly id: number;
  readonly name: string;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly tiers: readonly TierView[];
  readonly goldPass: Price;
  readonly level: Price;
}

export interface StateMessage {
  readonly seasonId: number;
  readonly xp: number;
  readonly level: number;
  readonly goldPass: boolean;
  readonly freeClaimed: readonly number[];
  readonly goldClaimed: readonly number[];
}

export interface TierView {
  readonly level: number;
  readonly xpNeeded: number;
  readonly free: readonly RewardView[];
  readonly gold: readonly RewardView[];
}

const isRewardView = isRecordOf<RewardView>({
  kind: isText,
  amount: isNumber,
  furniClientId: isNumber,
  wallFurni: isTrueOrFalse,
  badge: isText,
});

const isTierView = isRecordOf<TierView>({
  level: isNumber,
  xpNeeded: isNumber,
  free: isListOf(isRewardView),
  gold: isListOf(isRewardView),
});

const isPrice = isRecordOf<Price>({ currency: isNumber, amount: isNumber });

const isSeasonMessage = isRecordOf<SeasonMessage>({
  id: isNumber,
  name: isText,
  startsAt: isText,
  endsAt: isText,
  tiers: isListOf(isTierView),
  goldPass: isPrice,
  level: isPrice,
});

const isStateMessage = isRecordOf<StateMessage>({
  seasonId: isNumber,
  xp: isNumber,
  level: isNumber,
  goldPass: isTrueOrFalse,
  freeClaimed: isListOf(isNumber),
  goldClaimed: isListOf(isNumber),
});

const isPurchaseResult = isRecordOf<PurchaseResult>({ ok: isTrueOrFalse, error: isMissingOr(isText) });

const isClaimResult = isRecordOf<ClaimResult>({ ok: isTrueOrFalse, error: isMissingOr(isText) });

export const seasonMessage: ServerMessage<SeasonMessage> = { name: 'battlepass.season', isContent: isSeasonMessage };

export const stateMessage: ServerMessage<StateMessage> = { name: 'battlepass.state', isContent: isStateMessage };

export const askBuyGoldPass = (content: BuyGoldPassRequest): ServerQuestion<PurchaseResult> => ({
  name: 'battlepass.buy_gold_pass',
  content,
  isAnswer: isPurchaseResult,
});

export const askBuyLevel = (content: BuyLevelRequest): ServerQuestion<PurchaseResult> => ({
  name: 'battlepass.buy_level',
  content,
  isAnswer: isPurchaseResult,
});

export const askClaim = (content: ClaimRequest): ServerQuestion<ClaimResult> => ({
  name: 'battlepass.claim',
  content,
  isAnswer: isClaimResult,
});
