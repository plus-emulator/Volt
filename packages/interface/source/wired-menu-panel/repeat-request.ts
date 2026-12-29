import { createEffect } from 'solid-js';

const MILLISECONDS_BETWEEN_REQUESTS = 1000;

export const repeatRequest = <Wanted>(readWanted: () => Wanted, request: (wanted: Wanted) => void): void =>
  createEffect(readWanted, (wanted) => {
    request(wanted);
    const timer = setInterval(() => request(wanted), MILLISECONDS_BETWEEN_REQUESTS);
    return () => clearInterval(timer);
  });
