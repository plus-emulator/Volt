import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { MILLISECONDS_PER_SECOND } from './milliseconds-per-second.ts';

const countSeconds = (endsAt: number | undefined): number =>
  Math.max(0, Math.ceil(((endsAt ?? 0) - performance.now()) / MILLISECONDS_PER_SECOND));

export const createCountdown = (readEnd: Accessor<number | undefined>): Accessor<number> => {
  const [secondsLeft, setSecondsLeft] = createSignal(countSeconds(untrack(readEnd)));
  createEffect(readEnd, (endsAt) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = (): void => {
      const seconds = countSeconds(endsAt);
      setSecondsLeft(seconds);
      if (seconds === 0 || endsAt === undefined) return;
      const nextTickAt = endsAt - (seconds - 1) * MILLISECONDS_PER_SECOND;
      timer = setTimeout(tick, nextTickAt - performance.now());
    };
    tick();
    return () => clearTimeout(timer);
  });
  return secondsLeft;
};
