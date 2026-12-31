import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { MILLISECONDS_PER_SECOND } from './milliseconds-per-second.ts';

const countSeconds = (endsAt: number | undefined): number =>
  Math.max(0, Math.ceil(((endsAt ?? 0) - performance.now()) / MILLISECONDS_PER_SECOND));

const everySecond = (): number => 1;

export const createCountdown = (
  readEnd: Accessor<number | undefined>,
  findStep: (secondsLeft: number) => number = everySecond,
): Accessor<number> => {
  const [secondsLeft, setSecondsLeft] = createSignal(countSeconds(untrack(readEnd)));
  createEffect(readEnd, (endsAt) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = (): void => {
      const seconds = countSeconds(endsAt);
      setSecondsLeft(seconds);
      if (seconds === 0 || endsAt === undefined) return;
      const step = findStep(seconds);
      const nextSeconds = Math.floor(seconds / step) * step - 1;
      const nextTickAt = endsAt - nextSeconds * MILLISECONDS_PER_SECOND;
      timer = setTimeout(tick, nextTickAt - performance.now());
    };
    tick();
    return () => clearTimeout(timer);
  });
  return secondsLeft;
};
