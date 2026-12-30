import type { ChestNews, TransactionKind, TransactionReward } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';
import { nameReason, UNKNOWN_REASON } from './name-reason.ts';

type CodedNews = Extract<ChestNews, { readonly code: number }>;

const UPGRADED = 0;

const TRANSACTION_KEYS: Readonly<Record<TransactionKind, WindowTextKey>> = {
  deposit: 'wired_transactions.notification.success.0',
  withdrawal: 'wired_transactions.notification.success.1',
  payment: 'wired_transactions.notification.success.3',
  trade: 'wired_transactions.notification.success.4',
};

const SANDBOX_MESSAGES: ReadonlyMap<number, string> = new Map([
  [0, 'The furniture is in your inventory.'],
  [1, 'You may not give yourself furniture.'],
  [2, 'The hotel cannot give you this furniture.'],
]);

const CODED_DESCRIBERS: Readonly<Record<CodedNews['kind'], (code: number) => Wording>> = {
  transactionFailed: (code) => ({
    key: 'wired_transactions.notification.fail',
    values: { reason: nameReason(`wired_transactions.notification.fail.${code}`) },
  }),
  upgraded: (code) =>
    code === UPGRADED
      ? { key: 'wiredchests.upgrade.result.success' }
      : {
          key: 'wiredchests.upgrade.result.error',
          values: { reason: nameReason(`wiredchests.upgrade.result.error.${code}`) },
        },
  offerRefused: (code) => ({
    key: 'wired_transactions.notification.trade_error',
    values: { error: nameReason(`wired_transactions.notification.trade_error.${code}`) },
  }),
  sandboxAnswered: (code) => SANDBOX_MESSAGES.get(code) ?? UNKNOWN_REASON,
};

const PLAIN_MESSAGES = {
  settingsSaved: 'The chest is saved.',
  contractSaved: 'The contract is saved.',
  contractRefused: 'Not saved. A contract can only hold furniture that may be traded.',
};

const nameReward = ({ isShownAtOnce }: TransactionReward): Wording => ({
  key: isShownAtOnce
    ? 'wired_transactions.notification.success.2'
    : 'wired_transactions.notification.success.2.click_to_popup',
});

export const describeChestNews = (news: ChestNews): Wording => {
  if ('code' in news) return CODED_DESCRIBERS[news.kind](news.code);
  if (news.kind === 'transactionCompleted') return { key: TRANSACTION_KEYS[news.transaction] };
  if (news.kind === 'rewarded') return nameReward(news.reward);
  return PLAIN_MESSAGES[news.kind];
};
