import { type Habbicon, type HabbiconSet, listHabbicons } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { type HabbiconGroup, type HabbiconSetNamer, nameHabbiconSet } from '../group-habbicons.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabbiconOrder } from './create-habbicon-order.ts';

export interface HabbiconBook {
  readonly sets: Accessor<readonly HabbiconSet[]>;
  readonly isLoaded: () => boolean;
  readonly findTitle: (habbiconId: number) => string;
  readonly findSetTitle: HabbiconSetNamer;
  readonly findDescription: (set: HabbiconSet) => string;
  readonly findOrder: (habbiconId: number) => HabbiconOrder | undefined;
  readonly findHabbicon: (habbiconId: number) => Habbicon | undefined;
}

export const createHabbiconBook = ({ habbicons, loadTitles }: HabbiconControls): HabbiconBook => {
  const listedSets = followSource(habbicons, (source) => source.sets);
  const titles = createMemo(loadTitles);
  const sets = () => listedSets() ?? [];
  return {
    sets,
    isLoaded: () => listedSets() !== undefined,
    findTitle: (habbiconId) => titles().get(String(habbiconId)) ?? '',
    findSetTitle: (set) => nameHabbiconSet(titles(), set),
    findDescription: ({ code }) => titles().get(`about ${code}`) ?? '',
    findOrder: (habbiconId) => {
      const isWanted = ({ id }: Habbicon): boolean => id === habbiconId;
      const set = sets().find((listed) => listed.habbicons.some(isWanted));
      return set && { set, habbicon: set.habbicons.find(isWanted) };
    },
    findHabbicon: (habbiconId) =>
      sets()
        .flatMap(listHabbicons)
        .find(({ id }) => id === habbiconId),
  };
};

export const groupFavourites = ({ sets }: HabbiconBook, title: string): readonly HabbiconGroup[] => {
  const habbicons = sets()
    .flatMap(listHabbicons)
    .filter(({ state }) => state === 'favourite');
  return habbicons.length > 0 ? [{ id: 0, title, habbicons }] : [];
};
