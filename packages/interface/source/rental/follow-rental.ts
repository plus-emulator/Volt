import type { Rental } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { describeTimeSpan } from '../measure-age.ts';
import { useWindowTexts } from '../window-texts.tsx';

export const followRental = (readRental: () => Rental | undefined): Accessor<string> => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => readRental()?.endsAt);
  return createMemo(() => {
    const rental = readRental();
    const seconds = rental?.endsAt === undefined ? (rental?.seconds ?? 0) : secondsLeft();
    return describeTimeSpan(readText, seconds, '');
  });
};
