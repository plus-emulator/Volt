import { type Accessor, createEffect, createSignal } from 'solid-js';

const MILLISECONDS_PER_SECOND = 1000;

const countSeconds = (endsAt: number): number =>
  Math.max(0, Math.ceil((endsAt - Date.now()) / MILLISECONDS_PER_SECOND));

export const createCountdown = (readEnd: () => number | undefined): Accessor<number> => {
  const [secondsLeft, setSecondsLeft] = createSignal(0);
  createEffect(readEnd, (endsAt = 0) => {
    const update = (): void => {
      setSecondsLeft(countSeconds(endsAt));
      if (countSeconds(endsAt) === 0) clearInterval(timer);
    };
    const timer = setInterval(update, MILLISECONDS_PER_SECOND);
    update();
    return () => clearInterval(timer);
  });
  return secondsLeft;
};
