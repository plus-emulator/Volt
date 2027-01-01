import { type Habbicon, type HabbiconSet, isOwnedHabbicon, listHabbicons } from '@volt/world';

export interface HabbiconGroup {
  readonly id: number;
  readonly title: string;
  readonly habbicons: readonly Habbicon[];
}

export type HabbiconSetNamer = (set: HabbiconSet) => string;

export const nameHabbiconSet = (titles: ReadonlyMap<string, string>, { code }: HabbiconSet): string =>
  titles.get(code) ?? code.charAt(0).toUpperCase() + code.slice(1);

export const groupOwnedHabbicons = (
  sets: readonly HabbiconSet[],
  nameSet: HabbiconSetNamer,
): readonly HabbiconGroup[] =>
  sets
    .map((set) => ({
      id: set.id,
      title: nameSet(set),
      habbicons: listHabbicons(set).filter(isOwnedHabbicon),
    }))
    .filter(({ habbicons }) => habbicons.length > 0);
