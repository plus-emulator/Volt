import type { Friend } from '@volt/world';

const NAME_ORDER = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

export const sortFriends = (friendsById: ReadonlyMap<number, Friend>): readonly Friend[] =>
  [...friendsById.values()].toSorted((one, other) => NAME_ORDER.compare(one.name, other.name));

export const findFriends = (sortedFriends: readonly Friend[], searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return sortedFriends.filter(({ name }) => name.toLowerCase().includes(wantedText));
};
