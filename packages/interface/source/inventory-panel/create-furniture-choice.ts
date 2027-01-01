import type { OwnedFurniture } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { putNewFirst } from '../put-new-first.ts';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import type { NewThingsView } from '../view-new-things.ts';
import { followDescriber } from './decoration-texts.ts';
import { type FurnitureQuery, isClassPlace, isWantedFurniture, listTypeOptions } from './furniture-filters.ts';
import { searchStacks } from './search-stacks.ts';
import { sortStacks } from './sort-stacks.ts';

export interface FurnitureSources {
  readonly building: Pick<BuildingControls, 'inventory' | 'loadDescriber' | 'loadDescriptions' | 'requestInventory'>;
  readonly canShow?: ((furniture: OwnedFurniture) => boolean) | undefined;
  readonly takenIds?: ReadonlySet<number> | undefined;
  readonly loadTraits?: BuildingControls['loadTraits'] | undefined;
  readonly loadClassifier?: BuildingControls['loadClassifier'] | undefined;
  readonly newThings?: NewThingsView;
}

export const createFurnitureChoice = (props: FurnitureSources) => {
  const furniture = followSource(props.building.inventory, (inventory) => inventory.furniture);
  const [selectedKey, setSelectedKey] = createSignal<string>();
  const [searchText, setSearchText] = createSignal('');
  const [query, setQuery] = createSignal<FurnitureQuery>({ place: 'all', type: 'any', order: 'default' });
  const describer = followDescriber(props.building.loadDescriber);
  const hasClassPlace = createMemo(() => isClassPlace(query().place));
  const classifier = createMemo(() => (hasClassPlace() ? props.loadClassifier?.() : undefined));
  const hasTypeFilter = createMemo(() => !hasClassPlace() && query().type !== 'any');
  const hasTrait = createMemo(() => (hasTypeFilter() ? props.loadTraits?.() : undefined));
  const shownFurniture = () => [...(furniture()?.values() ?? [])].filter((owned) => props.canShow?.(owned) ?? true);
  const typeOptions = createMemo(() => listTypeOptions(query().place, shownFurniture(), classifier()));
  const shownQuery = createMemo(() =>
    typeOptions().some(({ value }) => value === query().type) ? query() : { ...query(), type: 'any' },
  );
  const isWanted = ({ top }: FurnitureStack): boolean =>
    isWantedFurniture(top, shownQuery(), { classifier: classifier(), hasTrait: hasTrait() });
  const hasNewFurniture = ({ furniture: stacked }: FurnitureStack): boolean =>
    stacked.some(({ id }) => props.newThings?.newIds().has(id));
  const isFirst = ({ furniture: stacked }: FurnitureStack): boolean =>
    stacked.some(({ id }) => props.newThings?.firstIds().has(id));
  const stacks = createMemo(() => stackFurniture(shownFurniture(), props.takenIds).filter(isWanted));
  const sortedStacks = createMemo(() => putNewFirst(sortStacks(stacks(), query().order, describer()), isFirst));
  const foundStacks = createMemo(() => searchStacks(sortedStacks(), searchText(), describer()));
  const selectedStack = createMemo(() => foundStacks().find(({ key }) => key === selectedKey()) ?? foundStacks()[0]);

  const select = ({ furniture: stacked, key }: FurnitureStack): void => {
    setSelectedKey(key);
    props.newThings?.markSeen(stacked.map(({ id }) => id));
  };

  onSettled(() => {
    if (!props.building.inventory.furniture) props.building.requestInventory();
  });

  return {
    describer,
    foundStacks,
    furniture,
    hasNewFurniture,
    query: shownQuery,
    select,
    selectedStack,
    setQuery,
    setSearchText,
    stackCount: () => stacks().length,
    typeOptions,
  };
};
