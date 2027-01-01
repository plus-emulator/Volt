import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { ChestPageProps } from './chest-page-props.ts';

const STARTER_CLASS = 'wf_storage_furni_starter';

export const followStarter = ({ chest, controls }: ChestPageProps): (() => boolean) => {
  const finder = createMemo(() => controls.contents.loadFurnitureFinder());
  const typeId = followSource(controls.room, ({ floorFurniture }) => floorFurniture.get(chest.furnitureId)?.typeId);
  return () => finder()(STARTER_CLASS)?.typeId === typeId();
};
