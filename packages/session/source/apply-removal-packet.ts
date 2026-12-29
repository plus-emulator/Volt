import type { VariableRemoval } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const WALL_CATEGORY = 1;

export const applyRemovalPacket = createApplier<VariableRemoval>({
  pickUpQuestioned: (removal, { category, furnitureId }) =>
    removal.ask({ kind: category === WALL_CATEGORY ? 'wall' : 'floor', id: furnitureId }),
});
