import { createEffect } from 'solid-js';

const USUAL_PAUSE = 500;

export const repeatRequest = <Wanted>(
  readWanted: () => Wanted,
  request: (wanted: Wanted) => void,
  pause = USUAL_PAUSE,
): void =>
  createEffect(readWanted, (wanted) => {
    request(wanted);
    const timer = setInterval(() => request(wanted), pause);
    return () => clearInterval(timer);
  });
