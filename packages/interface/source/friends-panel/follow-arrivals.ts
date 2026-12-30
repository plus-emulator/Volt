import type { Friend, Friends } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';

const [seenIds, setSeenIds] = createSignal<ReadonlySet<number> | undefined>(undefined);

const listOnlineIds = (friendsById: ReadonlyMap<number, Friend>): ReadonlySet<number> =>
  new Set([...friendsById.values()].filter(({ isOnline }) => isOnline).map(({ id }) => id));

export const followArrivals = (friends: Friends, isListOpen: Accessor<boolean>): Accessor<boolean> => {
  const friendsById = followSource(friends, (source) => source.friendsById);
  const onlineIds = createMemo(() => listOnlineIds(friendsById()));
  createEffect(
    () => ({ hasSeenAll: isListOpen(), present: onlineIds() }),
    ({ hasSeenAll, present }) => {
      setSeenIds((seen) => (seen && !hasSeenAll ? seen.intersection(present) : present));
    },
  );
  return () => !isListOpen() && !onlineIds().isSubsetOf(seenIds() ?? onlineIds());
};
