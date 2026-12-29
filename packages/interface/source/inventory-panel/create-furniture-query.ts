import type { OwnedFurniture } from '@volt/world';
import { createSignal } from 'solid-js';
import { PLACE_FILTERS, TYPE_FILTERS } from './furniture-filters.ts';

export interface FurnitureQuery {
  readonly place: keyof typeof PLACE_FILTERS;
  readonly type: keyof typeof TYPE_FILTERS;
}

export const createFurnitureQuery = () => {
  const [query, setQuery] = createSignal<FurnitureQuery>({ place: 'all', type: 'any' });
  const isWanted = (furniture: OwnedFurniture): boolean =>
    PLACE_FILTERS[query().place](furniture) && TYPE_FILTERS[query().type](furniture);
  return { query, setQuery, isWanted };
};
