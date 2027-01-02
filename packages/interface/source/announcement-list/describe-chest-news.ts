import type { ChestNews, TransactionKind, TransactionReward } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';
import { nameReason } from '../name-reason.ts';
import type { NoticePictureContent } from './notice-picture.tsx';

type CodedNews = Extract<ChestNews, { readonly code: number }>;

interface ChestNewsDescription {
  readonly message: Wording;
  readonly picture?: NoticePictureContent;
}

const UPGRADED = 0;

const TRANSACTION_KEYS: Readonly<Record<TransactionKind, WindowTextKey>> = {
  deposit: 'wired_transactions.notification.success.0',
  withdrawal: 'wired_transactions.notification.success.1',
  payment: 'wired_transactions.notification.success.3',
  trade: 'wired_transactions.notification.success.4',
};

const DONATION_KEYS: ReadonlyMap<number, WindowTextKey> = new Map([
  [0, 'selfdonation.result.success'],
  [1, 'selfdonation.result.not_allowed'],
]);

const SUCCEEDED = { art: 'notice-chest-succeeded' } as const;

const CODED_DESCRIBERS: Readonly<Record<CodedNews['kind'], (code: number) => ChestNewsDescription>> = {
  transactionFailed: (code) => ({
    message: {
      key: 'wired_transactions.notification.fail',
      values: { reason: nameReason(`wired_transactions.notification.fail.${code}`) },
    },
    picture: { art: 'notice-chest-rejected' },
  }),
  upgraded: (code) => ({
    message:
      code === UPGRADED
        ? { key: 'wiredchests.upgrade.result.success' }
        : {
            key: 'wiredchests.upgrade.result.error',
            values: { reason: nameReason(`wiredchests.upgrade.result.error.${code}`) },
          },
  }),
  offerRefused: (code) => ({
    message: {
      key: 'wired_transactions.notification.trade_error',
      values: { error: nameReason(`wired_transactions.notification.trade_error.${code}`) },
    },
    picture: { art: 'notice-chest-trade' },
  }),
  sandboxAnswered: (code) => ({ message: { key: DONATION_KEYS.get(code) ?? 'selfdonation.result.failed' } }),
};

const SETTINGS_SAVED = 'The chest is saved.';

const nameReward = ({ isShownAtOnce }: TransactionReward): Wording => ({
  key: isShownAtOnce
    ? 'wired_transactions.notification.success.2'
    : 'wired_transactions.notification.success.2.click_to_popup',
});

export const describeChestNews = (news: ChestNews): ChestNewsDescription => {
  if ('code' in news) return CODED_DESCRIBERS[news.kind](news.code);
  if (news.kind === 'transactionCompleted') {
    return { message: { key: TRANSACTION_KEYS[news.transaction] }, picture: SUCCEEDED };
  }
  return news.kind === 'rewarded'
    ? { message: nameReward(news.reward), picture: SUCCEEDED }
    : { message: SETTINGS_SAVED };
};
