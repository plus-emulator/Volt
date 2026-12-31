import type { WiredTransaction } from '@volt/world';
import { nameKnown } from '../name-known.ts';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import type { WiredTextReader } from '../wired-texts.tsx';

interface TransactionColumnSources {
  readonly text: WiredTextReader;
  readonly place: 'menu' | 'window';
  readonly openProfile: (accountId: number) => void;
}

const ORIGINS = [0, 1, 2, 3, 4, 5] as const;

const TITLES = {
  menu: {
    type: 'wiredmenu.chests.room_logs.column.type',
    username: 'wiredmenu.chests.room_logs.column.username',
    withdraws: 'wiredmenu.chests.room_logs.column.withdraws',
    deposits: 'wiredmenu.chests.room_logs.column.deposits',
  },
  window: {
    type: 'wiredchests.logs.col.type',
    username: 'wiredchests.logs.col.username',
    withdraws: 'wiredchests.logs.col.withdraws',
    deposits: 'wiredchests.logs.col.deposits',
  },
} as const;

const AMOUNTS = {
  menu: {
    furniture: 'wiredmenu.chests.room_logs.only_furni',
    credits: 'wiredmenu.chests.room_logs.only_coins',
    both: 'wiredmenu.chests.room_logs.furni_and_coins',
  },
  window: {
    furniture: 'wiredchests.logs.only_furni',
    credits: 'wiredchests.logs.only_coins',
    both: 'wiredchests.logs.furni_and_coins',
  },
} as const;

const SHARES = { menu: { type: 0.28, other: 0.24 }, window: { type: 0.2, other: 0.16 } } as const;

const TIME_SHARE = 0.18;
const CHESTS_SHARE = 0.14;

export const listTransactionColumns = ({ openProfile, place, text }: TransactionColumnSources) => {
  const titles = TITLES[place];
  const amounts = AMOUNTS[place];
  const shares = SHARES[place];
  const nameOrigin = (origin: (typeof ORIGINS)[number]): string =>
    text(place === 'menu' ? `wiredmenu.chests.transaction.type.${origin}` : `wired_transactions.type.${origin}`);
  const describeAmount = (furniture: number, credits: number): string => {
    if (furniture <= 0 && credits <= 0) return '-';
    if (credits <= 0) return text(amounts.furniture, { amount: furniture });
    if (furniture <= 0) return text(amounts.credits, { amount: credits });
    return text(amounts.both, { amount: furniture, amount2: credits });
  };
  return {
    type: {
      title: text(titles.type),
      share: shares.type,
      read: ({ origin }) => ({ text: nameKnown(ORIGINS, origin, nameOrigin) }),
    },
    timestamp: {
      title: text('wiredchests.logs.col.timestamp'),
      share: TIME_SHARE,
      read: ({ time }) => ({ text: time }),
    },
    username: {
      title: text(titles.username),
      share: shares.other,
      read: ({ accountId, playerName }) => ({
        text: playerName,
        copiedText: playerName,
        onOpen: () => openProfile(accountId),
      }),
    },
    withdraws: {
      title: text(titles.withdraws),
      share: shares.other,
      read: ({ takenCredits, takenFurniture }) => ({ text: describeAmount(takenFurniture, takenCredits) }),
    },
    deposits: {
      title: text(titles.deposits),
      share: shares.other,
      read: ({ storedCredits, storedFurniture }) => ({ text: describeAmount(storedFurniture, storedCredits) }),
    },
    chests: {
      title: text('wiredchests.logs.col.chests'),
      share: CHESTS_SHARE,
      read: ({ chestCount }) => ({ text: String(chestCount) }),
    },
  } satisfies Record<string, WiredColumn<WiredTransaction>>;
};
