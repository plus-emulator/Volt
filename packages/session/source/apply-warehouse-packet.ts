import type { Warehouse } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export const applyWarehousePacket = createApplier<Warehouse>({
  warehouseLimitChanged: (warehouse, { limit }) => warehouse.changeLimit(limit),
  warehousePlacedCounted: (warehouse, { placedCount }) => warehouse.countPlaced(placedCount),
  warehousePlacementQuestioned: (warehouse, { placement }) => warehouse.questionPlacement(placement),
});
