import { measureAge } from '../measure-age.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { TextReader } from '../window-texts.tsx';

export const describeAge = (readText: TextReader, moment: number): string => {
  const { amount, unit } = measureAge(Math.max(0, Date.now() - moment) / MILLISECONDS_PER_SECOND);
  return readText(`friendlytime.${unit}.ago`, { amount });
};
