import { Inventory, type TransactionKind, type WiredChests } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readTradedFurniture } from './read-traded-furniture.ts';

const TRANSACTIONS: readonly TransactionKind[] = ['deposit', 'withdrawal', 'reward', 'payment', 'trade'];

const findStored = ({ content: { chest } }: WiredChests, furnitureId: number): Inventory | undefined =>
  chest?.kind === 'furniture' && chest.furnitureId === furnitureId ? chest.stored : undefined;

const WIRED_CHESTS_PACKET_APPLIERS: PacketAppliers<WiredChests> = {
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
  chestSettingsSaved: (chests) => chests.show({ news: { kind: 'settingsSaved' } }),
  chestUpgraded: (chests, { result }) => chests.show({ news: { kind: 'upgraded', result } }),
  transactionFailed: (chests, { reason }) => chests.show({ news: { kind: 'transactionFailed', reason } }),
  transactionCompleted: (chests, { transaction: { type } }) => {
    const transaction = TRANSACTIONS[type];
    if (transaction) chests.show({ news: { kind: 'transactionCompleted', transaction } });
  },
};

export const applyWiredChestsPacket = <Kind extends keyof PacketByKind>(
  chests: WiredChests,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => WIRED_CHESTS_PACKET_APPLIERS[kind]?.(chests, packet, performance.now());
