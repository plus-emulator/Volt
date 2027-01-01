import {
  type Announcements,
  type ChestNews,
  type ExchangeRule,
  type ExchangeTerms,
  Inventory,
  MOST_PARTS,
  MOST_PAYMENTS,
  type TransactionKind,
  type WiredChests,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { openTradeSide, readTradeSide } from './read-trade-side.ts';
import { readTradedFurniture } from './read-traded-furniture.ts';

interface ChestsWorld {
  readonly announcements: Announcements;
  readonly wiredChests: WiredChests;
}

const TRANSACTIONS: Readonly<Record<number, TransactionKind>> = {
  0: 'deposit',
  1: 'withdrawal',
  3: 'payment',
  4: 'trade',
};
const NOBODY = 0;
const ONE_CHEST = 0;
const CANCELLED_BY_PLAYER = 0;
const MOST_REWARDED_PARTS = 100;

const limitRule = (rule: ExchangeRule): ExchangeRule => rule.slice(0, MOST_PARTS);

const limitTerms = <Terms extends ExchangeTerms>(terms: Terms): Terms => ({
  ...terms,
  payments: terms.payments.slice(0, MOST_PAYMENTS).map(limitRule),
  reward: limitRule(terms.reward),
});

const findStored = ({ content: { chest } }: WiredChests, furnitureId: number): Inventory | undefined =>
  chest?.kind === 'furniture' && chest.furnitureId === furnitureId ? chest.stored : undefined;

const tellNews = ({ announcements, wiredChests }: ChestsWorld, news: ChestNews): void => {
  wiredChests.show({ news });
  announcements.add({ kind: 'chestNews', news });
};

export const applyWiredChestsPacket = createPanelApplier<ChestsWorld>({
  chestCreditsCounted: ({ wiredChests: chests }, { credits, furnitureId, isUpdate }) => {
    if (isUpdate && chests.content.chest?.furnitureId !== furnitureId) return;
    chests.show({ chest: { kind: 'credits', furnitureId, credits } });
  },
  chestFurnitureListed: ({ wiredChests: chests }, { furniture, furnitureId, pageCount, pageNumber }) => {
    if (pageNumber === 0) chests.show({ chest: { kind: 'furniture', furnitureId, stored: new Inventory() } });
    findStored(chests, furnitureId)?.receivePage({
      furniture: furniture.map(readTradedFurniture),
      pageCount,
      pageNumber,
    });
  },
  chestFurnitureChanged: ({ wiredChests: chests }, { added, furnitureId, removedIds }) => {
    const stored = findStored(chests, furnitureId);
    stored?.remove(removedIds);
    stored?.add(added.map(readTradedFurniture));
  },
  chestSettingsSaved: (world, { furnitureId, isNoticeForm }) =>
    tellNews(world, { kind: 'settingsSaved', furnitureId, isNoticeForm }),
  chestUpgraded: (world, { result }) => tellNews(world, { kind: 'upgraded', code: result }),
  transactionFailed: (world, { reason }) => tellNews(world, { kind: 'transactionFailed', code: reason }),
  transactionCompleted: (world, { transaction: { reward, type } }) => {
    const transaction = TRANSACTIONS[type];
    if (transaction) tellNews(world, { kind: 'transactionCompleted', transaction });
    if (!reward) return;
    tellNews(world, { kind: 'rewarded', reward: { ...reward, parts: reward.parts.slice(0, MOST_REWARDED_PARTS) } });
  },
  wiredTradeStarted: ({ wiredChests: chests }, { hasOpenTerms, isReplacement, secondsLeft, terms }, now) =>
    chests.show({
      trade: {
        terms: limitTerms(terms),
        hasOpenTerms,
        isReplacement,
        endsAt: secondsLeft > 0 ? addSeconds(now, secondsLeft) : undefined,
        given: openTradeSide(NOBODY),
        received: openTradeSide(NOBODY),
        canAccept: false,
        times: 0,
      },
    }),
  wiredTradeChanged: ({ wiredChests: chests }, { canAccept, given, received, times }) => {
    const { trade } = chests.content;
    if (!trade) return;
    chests.show({
      trade: { ...trade, given: readTradeSide(given), received: readTradeSide(received), canAccept, times },
    });
  },
  wiredTradeCompleted: ({ wiredChests: chests }) => chests.show({ trade: undefined }),
  wiredTradeCancelled: ({ announcements, wiredChests: chests }, { reason }) => {
    chests.show({ trade: undefined });
    if (reason !== CANCELLED_BY_PLAYER) announcements.add({ kind: 'refused', action: 'wiredTrading', reason });
  },
  wiredOfferRefused: (world, { reason }) => tellNews(world, { kind: 'offerRefused', code: reason }),
  transactionsListed: ({ wiredChests: chests }, { pageNumber, pageSize, scope, scopeId, total, transactions }) =>
    chests.show({
      transactions: { chestId: scope === ONE_CHEST ? scopeId : undefined, total, pageNumber, pageSize, transactions },
    }),
  sandboxFurnitureAnswered: (world, { result }) => tellNews(world, { kind: 'sandboxAnswered', code: result }),
  contractShown: ({ wiredChests: chests }, { contract }) => chests.show({ contract: limitTerms(contract) }),
  contractAnswered: ({ announcements, wiredChests: chests }, { isSaved }) => {
    if (isSaved) chests.show({ contract: undefined });
    else announcements.add({ kind: 'contractRefused' });
  },
});
