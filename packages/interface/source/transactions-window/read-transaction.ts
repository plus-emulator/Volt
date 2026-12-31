import type { WiredTransaction } from '@volt/world';
import { nameKnown } from '../name-known.ts';
import type { WiredTextReader } from '../wired-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';

const ORIGINS = [0, 1, 2, 3, 4, 5] as const;

export const listTransactionColumns = (text: WiredTextReader, openProfile: (accountId: number) => void) => {
  const describeAmount = (furniture: number, credits: number): string => {
    if (furniture <= 0 && credits <= 0) return '-';
    if (credits <= 0) return text('wiredmenu.chests.room_logs.only_furni', { amount: furniture });
    if (furniture <= 0) return text('wiredmenu.chests.room_logs.only_coins', { amount: credits });
    return text('wiredmenu.chests.room_logs.furni_and_coins', { amount: furniture, amount2: credits });
  };
  return {
    type: {
      title: text('wiredmenu.chests.room_logs.column.type'),
      share: 0.28,
      read: (transaction: WiredTransaction) => ({
        text: nameKnown(ORIGINS, transaction.origin, (origin) => text(`wiredmenu.chests.transaction.type.${origin}`)),
      }),
    },
    username: {
      title: text('wiredmenu.chests.room_logs.column.username'),
      share: 0.24,
      read: (transaction: WiredTransaction) => ({
        text: transaction.playerName,
        copiedText: transaction.playerName,
        onOpen: () => openProfile(transaction.accountId),
      }),
    },
    withdraws: {
      title: text('wiredmenu.chests.room_logs.column.withdraws'),
      share: 0.24,
      read: (transaction: WiredTransaction) => ({
        text: describeAmount(transaction.takenFurniture, transaction.takenCredits),
      }),
    },
    deposits: {
      title: text('wiredmenu.chests.room_logs.column.deposits'),
      share: 0.24,
      read: (transaction: WiredTransaction) => ({
        text: describeAmount(transaction.storedFurniture, transaction.storedCredits),
      }),
    },
  } satisfies Record<string, WiredColumn<WiredTransaction>>;
};
