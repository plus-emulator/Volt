import type { TargetedOffer } from '@volt/world';
import type { Accessor } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import type { TextReader } from '../window-texts.tsx';
import { writeDuration } from '../write-duration.ts';

const SECONDS_PER_HOUR = 3600;
const HOURS_PER_DAY = 24;

const findStep = (secondsLeft: number): number => (secondsLeft < SECONDS_PER_HOUR ? 1 : SECONDS_PER_HOUR);

export const createOfferClock = (
  readOffer: Accessor<TargetedOffer | undefined>,
  readText: TextReader,
): Accessor<string> => {
  const secondsLeft = createCountdown(() => {
    const endsAt = readOffer()?.endsAt;
    return endsAt && endsAt.getTime() - performance.timeOrigin;
  }, findStep);
  return () => {
    const hours = Math.floor(secondsLeft() / SECONDS_PER_HOUR);
    if (hours > HOURS_PER_DAY) return readText('friendlytime.days', { amount: Math.round(hours / HOURS_PER_DAY) });
    if (hours > 0) return readText('friendlytime.hours.short', { amount: hours });
    return writeDuration(secondsLeft());
  };
};
