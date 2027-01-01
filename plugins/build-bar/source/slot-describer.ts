import type { PluginApi } from '@volt/plugin-api';
import { createMemo } from 'solid-js';
import type { SlotView } from './generated/messages.ts';

interface SlotDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export type SlotDescriber = (slot: SlotView) => SlotDescription;

export const createSlotDescriber = ({ loadFurnitureDescriber }: PluginApi): SlotDescriber => {
  const describer = createMemo(() => loadFurnitureDescriber());
  return ({ param, typeId, wall }) => describer()({ kind: wall ? 'wall' : 'floor', typeId, state: param });
};
