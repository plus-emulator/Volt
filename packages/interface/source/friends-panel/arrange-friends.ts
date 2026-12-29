import type { Friend, FriendCategory } from '@volt/world';

export interface FriendHeading {
  readonly heading: string;
}

const UNSORTED: FriendCategory = { id: 0, name: 'Online' };
const OFFLINE: FriendCategory = { id: -1, name: 'Offline' };
const NAME_ORDER = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

const findFriends = (friendsById: ReadonlyMap<number, Friend>, searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return [...friendsById.values()]
    .filter(({ name }) => name.toLowerCase().includes(wantedText))
    .toSorted(
      (one, other) => Number(other.isOnline) - Number(one.isOnline) || NAME_ORDER.compare(one.name, other.name),
    );
};

export const arrangeFriends = (
  friendsById: ReadonlyMap<number, Friend>,
  categories: readonly FriendCategory[],
  searchText: string,
): readonly (Friend | FriendHeading)[] => {
  const foundFriends = findFriends(friendsById, searchText);
  if (categories.length === 0) return foundFriends;
  const friendsByCategory = Map.groupBy(foundFriends, ({ categoryId, isOnline }) =>
    isOnline ? categoryId : OFFLINE.id,
  );
  return [UNSORTED, ...categories, OFFLINE].flatMap(({ id, name }) => {
    const friends = friendsByCategory.get(id);
    return friends ? [{ heading: name }, ...friends] : [];
  });
};
