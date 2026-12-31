import {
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

export const applyWiredChestsPacket = createPanelApplier<WiredChests>({
  chestCreditsCounted: (chests, { credits, furnitureId, isUpdate }) => {
    if (isUpdate && chests.content.chest?.furnitureId !== furnitureId) return;
    chests.show({ chest: { kind: 'credits', furnitureId, credits } });
  },
  chestFurnitureListed: (chests, { furniture, furnitureId, pageCount, pageNumber }) => {
    if (pageNumber === 0) chests.show({ chest: { kind: 'furniture', furnitureId, stored: new Inventory() } });
    findStored(chests, furnitureId)?.receivePage({
      furniture: furniture.map(readTradedFurniture),
      pageCount,
      pageNumber,
    });
  },
  chestFurnitureChanged: (chests, { added, furnitureId, removedIds }) => {
    const stored = findStored(chests, furnitureId);
    stored?.remove(removedIds);
    stored?.add(added.map(readTradedFurniture));
  },
  chestSettingsSaved: (chests, { furnitureId, isNoticeForm }) =>
    chests.show({ news: { kind: 'settingsSaved', furnitureId, isNoticeForm } }),
  chestUpgraded: (chests, { result }) => chests.show({ news: { kind: 'upgraded', code: result } }),
  transactionFailed: (chests, { reason }) => chests.show({ news: { kind: 'transactionFailed', code: reason } }),
  transactionCompleted: (chests, { transaction: { reward, type } }) => {
    const transaction = TRANSACTIONS[type];
    if (transaction) chests.show({ news: { kind: 'transactionCompleted', transaction } });
    if (!reward) return;
    chests.show({
      news: { kind: 'rewarded', reward: { ...reward, parts: reward.parts.slice(0, MOST_REWARDED_PARTS) } },
    });
  },
  wiredTradeStarted: (chests, { hasOpenTerms, isReplacement, secondsLeft, terms }, now) =>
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
  wiredTradeChanged: (chests, { canAccept, given, received, times }) => {
    const { trade } = chests.content;
    if (!trade) return;
    chests.show({
      trade: { ...trade, given: readTradeSide(given), received: readTradeSide(received), canAccept, times },
    });
  },
  wiredTradeCompleted: (chests) => chests.show({ trade: undefined }),
  wiredTradeCancelled: (chests, { reason }) =>
    chests.show({
      trade: undefined,
      ...(reason === CANCELLED_BY_PLAYER ? {} : { news: { kind: 'tradeCancelled', reason } }),
    }),
  wiredOfferRefused: (chests, { reason }) => chests.show({ news: { kind: 'offerRefused', code: reason } }),
  transactionsListed: (chests, { pageNumber, pageSize, scope, scopeId, total, transactions }) =>
    chests.show({
      transactions: { chestId: scope === ONE_CHEST ? scopeId : undefined, total, pageNumber, pageSize, transactions },
    }),
  sandboxFurnitureAnswered: (chests, { result }) => chests.show({ news: { kind: 'sandboxAnswered', code: result } }),
  contractShown: (chests, { contract }) => chests.show({ contract: limitTerms(contract) }),
  contractAnswered: (chests, { isSaved }) =>
    chests.show(isSaved ? { contract: undefined } : { news: { kind: 'contractRefused' } }),
});
