import { measureAge } from '../measure-age.ts';
import type { TextReader } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';

const FEWEST_UNITS = 3;

export const MINUTES_PER_DAY = 1440;

export const describeClubTime = (readText: TextReader, minutes: number): string => {
  const { amount, unit } = measureAge(minutes * SECONDS_PER_MINUTE, FEWEST_UNITS);
  return readText(`friendlytime.${unit}.short`, { amount });
};
