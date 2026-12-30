import type { Friends } from '@volt/world';
import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';

const [seenCount, setSeenCount] = createSignal<number | undefined>(undefined);

export const followArrivals = (friends: Friends, isListOpen: Accessor<boolean>): Accessor<boolean> => {
  const arrivalCount = followSource(friends, (source) => source.arrivalCount);
  createEffect(
    () => (isListOpen() || untrack(seenCount) === undefined ? arrivalCount() : undefined),
    (count) => {
      if (count !== undefined) setSeenCount(count);
    },
  );
  return () => !isListOpen() && arrivalCount() > (seenCount() ?? arrivalCount());
};
