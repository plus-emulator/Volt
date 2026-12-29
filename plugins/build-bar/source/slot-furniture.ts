import type { WarehouseFurniture } from '@volt/plugin-api';
import type { SlotView } from './generated/messages.ts';

const STANDARD_ROTATION = -1;

export const readSlotFurniture = (
  { direction, offerId, param, state, typeId, wall }: SlotView,
  height: number | undefined,
): WarehouseFurniture => ({
  kind: wall ? 'wall' : 'floor',
  offerId,
  typeId,
  variant: param,
  rotation: direction === STANDARD_ROTATION ? undefined : direction,
  state: String(state),
  height,
});

export const createSlot = (slot: number, { kind, offerId, typeId, variant }: WarehouseFurniture): SlotView => ({
  slot,
  offerId,
  typeId,
  wall: kind === 'wall',
  param: variant,
  direction: STANDARD_ROTATION,
  state: 0,
});
