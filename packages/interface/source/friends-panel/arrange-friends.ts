import type { Friend, FriendCategory } from '@volt/world';
import { compareNames } from '../compare-names.ts';

export interface FriendHeading {
  readonly categoryId: number;
  readonly name: string;
  readonly friendCount: number;
  readonly isFolded: boolean;
}

export type FriendEntry = Friend | FriendHeading;

interface FriendArrangement {
  readonly categories: readonly FriendCategory[];
  readonly foldedIds: ReadonlySet<number>;
  readonly searchText: string;
}

export const OFFLINE_CATEGORY: FriendCategory = { id: -1, name: 'Offline Friends' };

const UNSORTED: FriendCategory = { id: 0, name: 'Friends' };

const findFriends = (friendsById: ReadonlyMap<number, Friend>, searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return [...friendsById.values()].filter(({ name }) => name.toLowerCase().includes(wantedText));
};

const readCategoryId = ({ categoryId, isOnline }: Friend): number => (isOnline ? categoryId : OFFLINE_CATEGORY.id);

export const findCategoryIds = (
  friendsById: ReadonlyMap<number, Friend>,
  searchText: string,
  categoryId: number,
): ReadonlySet<number> =>
  new Set(
    findFriends(friendsById, searchText)
      .filter((friend) => readCategoryId(friend) === categoryId)
      .map(({ id }) => id),
  );

export const arrangeFriends = (
  friendsById: ReadonlyMap<number, Friend>,
  { categories, foldedIds, searchText }: FriendArrangement,
): readonly FriendEntry[] => {
  const friendsByCategory = Map.groupBy(findFriends(friendsById, searchText).toSorted(compareNames), readCategoryId);
  return [UNSORTED, ...categories, OFFLINE_CATEGORY].flatMap(({ id, name }): readonly FriendEntry[] => {
    const friends = friendsByCategory.get(id) ?? [];
    const isFolded = searchText.trim() === '' && foldedIds.has(id);
    const heading = { categoryId: id, name, friendCount: friends.length, isFolded };
    return isFolded ? [heading] : [heading, ...friends];
  });
};
