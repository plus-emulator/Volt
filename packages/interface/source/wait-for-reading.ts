import type { Accessor } from 'solid-js';
import { createCountdown } from './create-countdown.ts';

const READING_MILLISECONDS = 5000;

export const waitForReading = (): Accessor<number> => {
  const readyAt = performance.now() + READING_MILLISECONDS;
  return createCountdown(() => readyAt);
};
