import type { Friend } from '@volt/world';

const NAME_ORDER = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

export const arrangeFriends = (friendsById: ReadonlyMap<number, Friend>, searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return [...friendsById.values()]
    .filter(({ name }) => name.toLowerCase().includes(wantedText))
    .toSorted(
      (one, other) => Number(other.isOnline) - Number(one.isOnline) || NAME_ORDER.compare(one.name, other.name),
    );
};
