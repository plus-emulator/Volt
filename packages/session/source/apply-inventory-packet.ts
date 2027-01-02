import type { OwnedFurniture as OwnedEntry } from '@volt/protocol';
import { findColorVariant, type Inventory, type OwnedFurniture } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import { readGroupLook } from './read-group-look.ts';
import { readRental } from './read-rental.ts';
import { readSeedRarity } from './read-seed-rarity.ts';

const readOwnedFurniture = ({
  canRecycle,
  canSell,
  canStack,
  canTrade,
  category,
  extra,
  hasRentStarted,
  id,
  kind,
  secondsToExpiration,
  state,
  typeId,
}: OwnedEntry): OwnedFurniture => ({
  id,
  kind,
  typeId,
  category,
  state: findColorVariant(state.properties) ?? state.value,
  limitedEdition: state.limitedEdition,
  wrapping: extra,
  groupLook: readGroupLook(state),
  seedRarity: readSeedRarity(state),
  rental: readRental(secondsToExpiration, hasRentStarted),
  canStack,
  canTrade,
  canSell,
  canRecycle,
});

export const applyInventoryPacket = createPanelApplier<Inventory>({
  inventoryListed: (inventory, { furniture, pageCount, pageNumber }) =>
    inventory.receivePage({ pageCount, pageNumber, furniture: furniture.map(readOwnedFurniture) }),
  inventoryAdded: (inventory, { furniture }) => inventory.add(furniture.map(readOwnedFurniture)),
  inventoryRemoved: (inventory, { furnitureId }) => inventory.remove([furnitureId]),
  inventoryBatchRemoved: (inventory, { furnitureIds }) => inventory.remove(furnitureIds),
});
