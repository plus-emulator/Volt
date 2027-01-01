import type { Rental } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { measureAge } from '../measure-age.ts';
import { useWindowTexts } from '../window-texts.tsx';

const FEWEST_UNITS = 3;

export const followRental = (readRental: () => Rental | undefined): Accessor<string> => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => readRental()?.endsAt);
  return createMemo(() => {
    const rental = readRental();
    const { amount, unit } = measureAge(
      rental?.endsAt === undefined ? (rental?.seconds ?? 0) : secondsLeft(),
      FEWEST_UNITS,
    );
    return readText(`friendlytime.${unit}`, { amount });
  });
};
