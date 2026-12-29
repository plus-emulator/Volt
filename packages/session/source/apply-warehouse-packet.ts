import type { Warehouse } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyWarehousePacket = createApplier<Warehouse>({
  warehouseLimitChanged: (warehouse, { limit, secondsLeft }) => warehouse.changeLimit(limit, secondsLeft),
  warehousePlacedCounted: (warehouse, { placedCount }) => warehouse.countPlaced(placedCount),
  warehousePlacementQuestioned: (warehouse, { placement }) => warehouse.questionPlacement(placement),
});
