import type { Friend, FriendCategory } from '@volt/world';
import { compareNames } from '../compare-names.ts';

export interface FriendHeading {
  readonly categoryId: number;
  readonly name: string;
  readonly friendCount: number;
  readonly friendIds: ReadonlySet<number>;
  readonly isFolded: boolean;
}

export interface FriendPages {
  readonly categoryId: number;
  readonly firstPage: number;
  readonly linkCount: number;
  readonly shownPage: number;
}

export type FriendEntry =
  | { readonly kind: 'friend'; readonly friend: Friend }
  | { readonly kind: 'heading'; readonly heading: FriendHeading }
  | { readonly kind: 'pages'; readonly pages: FriendPages };

interface FriendArrangement {
  readonly categories: readonly FriendCategory[];
  readonly foldedIds: ReadonlySet<number>;
  readonly pagesByCategory: ReadonlyMap<number, number>;
  readonly pageSize: number;
}

export const OFFLINE_CATEGORY_ID = -1;

export const UNSORTED_CATEGORY_ID = 0;

export const FRIENDS_PER_PAGE = 100;

const SHORT_LINKS_PER_ROW = 4;
const LONG_LINKS_PER_ROW = 3;
const SHORT_LINK_COUNT = 10;

export const sortFriends = (friendsById: ReadonlyMap<number, Friend>): readonly Friend[] =>
  [...friendsById.values()].toSorted(compareNames);

export const findFriends = (sortedFriends: readonly Friend[], searchText: string): readonly Friend[] => {
  const wantedText = searchText.trim().toLowerCase();
  return sortedFriends.filter(({ name }) => name.toLowerCase().includes(wantedText));
};

const readCategoryId = ({ categoryId, isOnline }: Friend): number => (isOnline ? categoryId : OFFLINE_CATEGORY_ID);

const listFriends = (friends: readonly Friend[]): readonly FriendEntry[] =>
  friends.map((friend) => ({ kind: 'friend', friend }));

const turnPages = (
  friends: readonly Friend[],
  { categoryId, pageSize, wantedPage }: { categoryId: number; pageSize: number; wantedPage: number },
): readonly FriendEntry[] => {
  const pageCount = Math.ceil(friends.length / pageSize);
  if (pageCount < 2) return listFriends(friends);
  const shownPage = Math.min(wantedPage, pageCount - 1);
  const start = shownPage * pageSize;
  const linksPerRow = pageCount > SHORT_LINK_COUNT ? LONG_LINKS_PER_ROW : SHORT_LINKS_PER_ROW;
  const pageRows = Array.from({ length: Math.ceil(pageCount / linksPerRow) }, (_unused, row): FriendEntry => {
    const firstPage = row * linksPerRow;
    const linkCount = Math.min(linksPerRow, pageCount - firstPage);
    return { kind: 'pages', pages: { categoryId, firstPage, linkCount, shownPage } };
  });
  return [...pageRows, ...listFriends(friends.slice(start, start + pageSize))];
};

export const arrangeFriends = (
  foundFriends: readonly Friend[],
  { categories, foldedIds, pageSize, pagesByCategory }: FriendArrangement,
): readonly FriendEntry[] => {
  const friendsByCategory = Map.groupBy(foundFriends, readCategoryId);
  return categories.flatMap(({ id, name }): readonly FriendEntry[] => {
    const friends = friendsByCategory.get(id) ?? [];
    const isFolded = foldedIds.has(id);
    const friendIds = new Set(friends.map((friend) => friend.id));
    const heading: FriendEntry = {
      kind: 'heading',
      heading: { categoryId: id, name, friendCount: friends.length, friendIds, isFolded },
    };
    if (isFolded) return [heading];
    const wantedPage = pagesByCategory.get(id) ?? 0;
    return [heading, ...turnPages(friends, { categoryId: id, pageSize, wantedPage })];
  });
};

export const stripeEntries = (entries: readonly FriendEntry[]): readonly boolean[] => {
  let isStriped = false;
  return entries.map(({ kind }) => {
    if (kind !== 'pages') isStriped = !isStriped;
    return isStriped;
  });
};
