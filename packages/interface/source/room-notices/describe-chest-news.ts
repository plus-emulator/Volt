import type { ChestNews, TransactionKind } from '@volt/world';

const COMPLETED_MESSAGES: Readonly<Record<TransactionKind, string>> = {
  deposit: 'You put it in the chest.',
  withdrawal: 'You took it out of the chest.',
  reward: 'You got a reward.',
  payment: 'You paid.',
  trade: 'The trade is complete.',
};

const FAILURE_MESSAGES: ReadonlyMap<number, string> = new Map([
  [0, 'You cancelled the trade.'],
  [2, 'You took too long, so the trade was cancelled.'],
  [3, 'The trade was cancelled.'],
  [4, 'You are already trading. Finish that trade first.'],
  [5, 'The Wired of this trade is not set up well.'],
  [6, 'The chest does not hold enough for this.'],
  [7, 'What the chest promised is gone.'],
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

export const describeChestNews = (news: ChestNews): string => {
  if (news.kind === 'transactionCompleted') return COMPLETED_MESSAGES[news.transaction];
  if (news.kind === 'transactionFailed') {
    return FAILURE_MESSAGES.get(news.reason) ?? 'The hotel could not finish the trade.';
  }
  if (news.kind === 'upgraded') return UPGRADE_MESSAGES.get(news.result) ?? 'The hotel could not upgrade the chest.';
  return 'The chest is saved.';
};
