import type { ChestNews, TradeEnding, TransactionKind } from '@volt/world';
import { createEffect, createRoot } from 'solid-js';
import type { TextReader } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

const COMPLETED_MESSAGES: Readonly<Record<TransactionKind, string>> = {
  deposit: 'You put it in the chest.',
  withdrawal: 'You took it out of the chest.',
  payment: 'You paid.',
  trade: 'The trade is complete.',
};

const FAILURE_MESSAGES: ReadonlyMap<number, string> = new Map([
  [0, 'You cancelled the trade.'],
  [2, 'You took too long, so the trade was cancelled.'],
  [3, 'The trade was cancelled.'],
  [4, 'You are already trading. Finish that trade first.'],
  [5, 'The Wired of this trade is not set up well.'],
  [6, 'The chest does not hold enough.'],
  [7, 'The chest does not hold enough for the reward.'],
  [8, 'You are not allowed to trade.'],
  [9, 'The owner of the chest is not allowed to trade.'],
  [10, 'There was nothing to trade.'],
  [11, 'The chest is full.'],
  [12, 'Only the owner can take things out of this chest.'],
  [13, 'The chest is no longer in this room.'],
  [14, 'Too many chests take part in this trade.'],
  [15, 'The chest is locked or not ready for Wired.'],
  [16, 'The chest cannot give everything to more than one player.'],
  [17, 'Wired offered too many trades.'],
  [18, 'You are trading too fast.'],
  [19, 'The chest has no room for this.'],
]);

const UPGRADE_MESSAGES: ReadonlyMap<number, string> = new Map([
  [0, 'The chest can hold more now. Raise its limit to use that.'],
  [2, 'This chest cannot grow any further.'],
  [5, 'You do not have enough credits.'],
  [6, 'You do not have enough diamonds.'],
  [7, 'Only the owner can upgrade this chest.'],
  [10, 'A starter chest cannot be upgraded.'],
]);

const OFFER_REFUSALS: ReadonlyMap<number, string> = new Map([
  [0, 'You cannot give this furniture here.'],
  [1, 'You can give 500 pieces of furniture at most.'],
]);

const SANDBOX_MESSAGES: ReadonlyMap<number, string> = new Map([
  [0, 'The furniture is in your inventory.'],
  [1, 'You may not give yourself furniture.'],
  [2, 'The hotel cannot give you this furniture.'],
]);

const CODED_MESSAGES = {
  transactionFailed: FAILURE_MESSAGES,
  upgraded: UPGRADE_MESSAGES,
  offerRefused: OFFER_REFUSALS,
  sandboxAnswered: SANDBOX_MESSAGES,
};

const PLAIN_MESSAGES = {
  settingsSaved: 'The chest is saved.',
  contractSaved: 'The contract is saved.',
  contractRefused: 'Not saved. A contract can only hold furniture that may be traded.',
};

export const describeChestNews = (news: Exclude<ChestNews, { readonly kind: 'rewarded' }>): string => {
  if ('code' in news) return CODED_MESSAGES[news.kind].get(news.code) ?? 'The hotel refused this.';
  if (news.kind === 'transactionCompleted') return COMPLETED_MESSAGES[news.transaction];
  return PLAIN_MESSAGES[news.kind];
};

const TRADE_MESSAGES: Readonly<Partial<Record<TradeEnding, string>>> = {
  completed: 'The trade is complete.',
  cancelled: 'The trade was cancelled.',
  partnerUnavailable: 'That player does not accept trades.',
  partnerTrading: 'That player is already trading with someone else.',
};

const TRADE_KEYS: Readonly<Partial<Record<TradeEnding, WindowTextKey>>> = {
  forbiddenInHotel: 'inventory.trading.openfail.1',
  forbiddenInRoom: 'inventory.trading.openfail.6',
  alreadyTrading: 'inventory.trading.openfail.7',
};

const readWhenLoaded = (key: WindowTextKey, readText: TextReader, show: (text: string) => void): void =>
  createRoot((dispose) =>
    createEffect(
      () => readText(key),
      (text) => {
        show(text);
        dispose();
      },
    ),
  );

export const describeTradeEnding = (ending: TradeEnding, readText: TextReader, show: (text: string) => void): void => {
  const key = TRADE_KEYS[ending];
  if (key) readWhenLoaded(key, readText, show);
  else show(TRADE_MESSAGES[ending] ?? '');
};
