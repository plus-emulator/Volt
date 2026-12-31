import { type Accessor, createMemo, createSignal, untrack } from 'solid-js';

interface HeldState<Value> {
  readonly latest: Value;
  readonly shown: Value;
  readonly isHeld: boolean;
}

export const createHeldValue = <Value>(
  current: Accessor<Value>,
  findHeld: (shown: Value, latest: Value) => Value | undefined,
) => {
  const [releaseCount, setReleaseCount] = createSignal(0, { ownedWrite: true });
  const state = createMemo<HeldState<Value>>((previous) => {
    releaseCount();
    const latest = current();
    const held = previous && previous.latest !== latest ? findHeld(previous.shown, latest) : undefined;
    return { latest, shown: held ?? latest, isHeld: held !== undefined };
  });
  return {
    shown: () => state().shown,
    isHeld: () => state().isHeld,
    release: (): void => {
      if (untrack(state).isHeld) setReleaseCount((count) => count + 1);
    },
  };
};
