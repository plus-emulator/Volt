import type { Warehouse } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { createApplier } from './packet-appliers.ts';

export const applyWarehousePacket = createApplier<Warehouse>({
  warehouseLimitChanged: (warehouse, { limit, secondsLeft }) =>
    warehouse.changeLimit(limit, secondsLeft > 0 ? addSeconds(performance.now(), secondsLeft) : 0),
  warehousePlacedCounted: (warehouse, { placedCount }) => warehouse.countPlaced(placedCount),
  warehousePlacementQuestioned: (warehouse, { placement }) => warehouse.questionPlacement(placement),
});
