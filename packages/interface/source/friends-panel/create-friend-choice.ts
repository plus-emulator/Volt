import type { Friend } from '@volt/world';
import { createSignal } from 'solid-js';

export const createFriendChoice = (friendsById: () => ReadonlyMap<number, Friend>) => {
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(new Set());
  return {
    chosenIds,
    chosenFriends: () => [...chosenIds()].flatMap((friendId) => friendsById().get(friendId) ?? []),
    toggle: (friendId: number): void => {
      setChosenIds((ids) => ids.symmetricDifference(new Set([friendId])));
    },
    toggleAll: (friendIds: ReadonlySet<number>): void => {
      setChosenIds((ids) => (ids.isSupersetOf(friendIds) ? ids.difference(friendIds) : ids.union(friendIds)));
    },
    leaveOut: (friendIds: ReadonlySet<number>): void => {
      setChosenIds((ids) => ids.difference(friendIds));
    },
  };
};
