import { createEffect } from 'solid-js';

const USUAL_PAUSE = 500;

export const repeatWhileVisible = (request: () => void, pause: number): (() => void) => {
  const timer = setInterval(() => {
    if (!document.hidden) request();
  }, pause);
  return () => clearInterval(timer);
};

export const repeatRequest = <Wanted>(
  readWanted: () => Wanted,
  request: (wanted: Wanted) => void,
  pause = USUAL_PAUSE,
): void =>
  createEffect(readWanted, (wanted) => {
    request(wanted);
    return repeatWhileVisible(() => request(wanted), pause);
  });
