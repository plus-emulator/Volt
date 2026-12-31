import type { Warehouse } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { createApplier } from './packet-appliers.ts';

const findEnd = (secondsLeft: number): number => (secondsLeft > 0 ? addSeconds(performance.now(), secondsLeft) : 0);

export const applyWarehousePacket = createApplier<Warehouse>({
  warehouseLimitChanged: (warehouse, { limit, secondsLeft, secondsLeftWithGrace }) =>
    warehouse.changeLimit(limit, findEnd(secondsLeft), findEnd(secondsLeftWithGrace)),
  warehousePlacedCounted: (warehouse, { placedCount }) => warehouse.countPlaced(placedCount),
  warehousePlacementQuestioned: (warehouse, { placement }) => warehouse.questionPlacement(placement),
});
