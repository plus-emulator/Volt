import { type Accessor, createEffect } from 'solid-js';
import { createHeldValue } from './create-held-value.ts';

export const createTimedHold = <Value>(
  current: Accessor<Value>,
  findHeld: (shown: Value, latest: Value) => Value | undefined,
  countMilliseconds: (shown: Value) => number,
) => {
  const { isHeld, release, shown } = createHeldValue(current, findHeld);
  createEffect(
    () => (isHeld() ? countMilliseconds(shown()) : undefined),
    (wait) => {
      if (wait === undefined) return undefined;
      const timer = setTimeout(release, wait);
      return () => clearTimeout(timer);
    },
  );
  return { isHeld, shown };
};
