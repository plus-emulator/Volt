import type { OwnedFurniture as OwnedEntry } from '@volt/protocol';
import type { Inventory, OwnedFurniture } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readGroupLook } from './read-group-look.ts';
import { readSeedRarity } from './read-seed-rarity.ts';

const readOwnedFurniture = ({
  canRecycle,
  canSell,
  canStack,
  canTrade,
  category,
  extra,
  id,
  kind,
  state,
  typeId,
}: OwnedEntry): OwnedFurniture => ({
  id,
  kind,
  typeId,
  category,
  state: state.value,
  wrapping: extra,
  groupLook: readGroupLook(state),
  seedRarity: readSeedRarity(state),
  canStack,
  canTrade,
  canSell,
  canRecycle,
});

const INVENTORY_PACKET_APPLIERS: PacketAppliers<Inventory> = {
  inventoryListed: (inventory, { furniture, pageCount, pageNumber }) =>
    inventory.receivePage({ pageCount, pageNumber, furniture: furniture.map(readOwnedFurniture) }),
  inventoryAdded: (inventory, { furniture }) => inventory.add(furniture.map(readOwnedFurniture)),
  inventoryRemoved: (inventory, { furnitureId }) => inventory.remove([furnitureId]),
  inventoryBatchRemoved: (inventory, { furnitureIds }) => inventory.remove(furnitureIds),
};

export const applyInventoryPacket = <Kind extends keyof PacketByKind>(
  inventory: Inventory,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => INVENTORY_PACKET_APPLIERS[kind]?.(inventory, packet, performance.now());
