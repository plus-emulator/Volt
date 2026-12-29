import type { Friend, FriendCategory } from '@volt/world';
import { compareNames } from '../compare-names.ts';

export interface FriendHeading {
  readonly categoryId: number;
  readonly name: string;
  readonly friendCount: number;
  readonly friendIds: ReadonlySet<number>;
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

export const sortFriends = (friendsById: ReadonlyMap<number, Friend>): readonly Friend[] =>
  [...friendsById.values()].toSorted(compareNames);

export const findFriends = (sortedFriends: readonly Friend[], searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return sortedFriends.filter(({ name }) => name.toLowerCase().includes(wantedText));
};

const readCategoryId = ({ categoryId, isOnline }: Friend): number => (isOnline ? categoryId : OFFLINE_CATEGORY.id);

export const arrangeFriends = (
  foundFriends: readonly Friend[],
  { categories, foldedIds, searchText }: FriendArrangement,
): readonly FriendEntry[] => {
  const friendsByCategory = Map.groupBy(foundFriends, readCategoryId);
  return [UNSORTED, ...categories, OFFLINE_CATEGORY].flatMap(({ id, name }): readonly FriendEntry[] => {
    const friends = friendsByCategory.get(id) ?? [];
    const isFolded = searchText.trim() === '' && foldedIds.has(id);
    const friendIds = new Set(friends.map((friend) => friend.id));
    const heading = { categoryId: id, name, friendCount: friends.length, friendIds, isFolded };
    return isFolded ? [heading] : [heading, ...friends];
  });
};
