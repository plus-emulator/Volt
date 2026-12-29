import type { Warehouse } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const WAREHOUSE_PACKET_APPLIERS: PacketAppliers<Warehouse> = {
  warehouseLimitChanged: (warehouse, { limit }) => warehouse.changeLimit(limit),
  warehousePlacedCounted: (warehouse, { placedCount }) => warehouse.countPlaced(placedCount),
  warehousePlacementQuestioned: (warehouse, { placement }) => warehouse.questionPlacement(placement),
};

export const applyWarehousePacket = <Kind extends keyof PacketByKind>(
  warehouse: Warehouse,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => WAREHOUSE_PACKET_APPLIERS[kind]?.(warehouse, packet, performance.now());
