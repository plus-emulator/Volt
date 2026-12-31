import type { Recycler } from '@volt/world';
import { type Accessor, createEffect, createSignal, onCleanup } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { RecyclerControls } from '../recycler-controls.ts';

interface Rest {
  readonly status: Recycler['status'];
  readonly endsAt: number | undefined;
}

interface FollowedRest {
  readonly status: Accessor<Recycler['status']>;
  readonly secondsLeft: Accessor<number>;
}

export const followRest = ({ commands, recycler }: RecyclerControls): FollowedRest => {
  const [rest, setRest] = createSignal<Rest>({ status: undefined, endsAt: undefined });
  onCleanup(
    recycler.subscribe(({ kind }) => {
      if (kind !== 'described') return;
      const { secondsToRest, status } = recycler;
      const endsAt = status === 'resting' ? performance.now() + secondsToRest * MILLISECONDS_PER_SECOND : undefined;
      setRest({ status, endsAt });
    }),
  );
  createEffect(rest, ({ endsAt }) => {
    if (endsAt === undefined) return undefined;
    const timer = setTimeout(commands.requestStatus, endsAt - performance.now());
    return () => clearTimeout(timer);
  });
  return { status: () => rest().status, secondsLeft: createCountdown(() => rest().endsAt) };
};
