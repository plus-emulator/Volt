import type { Friend } from '@volt/world';
import { compareNames } from '../compare-names.ts';

export const listOnlineFriends = (
  friendsById: ReadonlyMap<number, Friend>,
  countUnread: (friendId: number) => number,
): readonly Friend[] => {
  const hasUnread = ({ id }: Friend): boolean => countUnread(id) > 0;
  return [...friendsById.values()]
    .filter(({ isOnline }) => isOnline)
    .toSorted((one, other) => Number(hasUnread(other)) - Number(hasUnread(one)) || compareNames(one, other));
};
