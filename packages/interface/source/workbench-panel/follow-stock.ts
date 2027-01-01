import { createMemo, onSettled } from 'solid-js';
import { followOwnedFurniture } from '../follow-owned-furniture.ts';
import type { HotelControls } from '../hotel-controls.ts';

export interface Material {
  readonly className: string;
  readonly title: string;
  readonly iconUrl: string;
  readonly ownedIds: readonly number[];
}

export type MaterialFinder = (className: string) => Material;

export const followStock = ({
  building,
  contents,
}: Pick<HotelControls, 'building' | 'contents'>): (() => MaterialFinder) => {
  const finder = createMemo(() => contents.loadFurnitureFinder());
  const describer = createMemo(() => building.loadDescriber());
  const inventory = followOwnedFurniture(building.inventory);
  const idsByType = createMemo(() =>
    Map.groupBy(inventory()?.values() ?? [], ({ kind, typeId }) => `${kind}${typeId}`),
  );
  onSettled(() => {
    if (!building.inventory.furniture) building.requestInventory();
  });
  return () => (className) => {
    const furniture = finder()(className);
    if (!furniture) return { className, title: className, iconUrl: '', ownedIds: [] };
    const owned = idsByType().get(`${furniture.kind}${furniture.typeId}`) ?? [];
    return { className, ...describer()(furniture), ownedIds: owned.map(({ id }) => id) };
  };
};
