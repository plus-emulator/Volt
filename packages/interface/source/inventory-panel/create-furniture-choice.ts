import type { NewThingId, OwnedFurniture } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { putNewFirst } from '../put-new-first.ts';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import { PLACE_FILTERS, TYPE_FILTERS } from './furniture-filters.ts';
import { searchStacks } from './search-stacks.ts';

export interface FurnitureQuery {
  readonly place: keyof typeof PLACE_FILTERS;
  readonly type: keyof typeof TYPE_FILTERS;
}

export interface FurnitureSources {
  readonly building: Pick<BuildingControls, 'inventory' | 'loadDescriber' | 'requestInventory'>;
  readonly canShow?: (furniture: OwnedFurniture) => boolean;
  readonly newIds?: ReadonlySet<NewThingId>;
}

export const createFurnitureChoice = (props: FurnitureSources) => {
  const furniture = followSource(props.building.inventory, (inventory) => inventory.furniture);
  const [selectedKey, setSelectedKey] = createSignal<string>();
  const [searchText, setSearchText] = createSignal('');
  const [query, setQuery] = createSignal<FurnitureQuery>({ place: 'all', type: 'any' });
  const describer = createMemo(() => props.building.loadDescriber());
  const isWanted = (owned: OwnedFurniture): boolean =>
    PLACE_FILTERS[query().place](owned) && TYPE_FILTERS[query().type](owned) && (props.canShow?.(owned) ?? true);
  const shownFurniture = () => [...(furniture()?.values() ?? [])].filter(isWanted);
  const hasNewFurniture = ({ furniture: stacked }: FurnitureStack): boolean =>
    stacked.some(({ id }) => props.newIds?.has(id));
  const stacks = createMemo(() => putNewFirst(stackFurniture(shownFurniture()), hasNewFurniture));
  const foundStacks = createMemo(() => searchStacks(stacks(), searchText(), describer()));
  const selectedStack = createMemo(() => foundStacks().find(({ key }) => key === selectedKey()) ?? foundStacks()[0]);

  onSettled(() => {
    if (!props.building.inventory.furniture) props.building.requestInventory();
  });

  return {
    describer,
    foundStacks,
    furniture,
    hasNewFurniture,
    query,
    selectedStack,
    setQuery,
    setSearchText,
    setSelectedKey,
  };
};
