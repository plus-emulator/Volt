import { measureAge } from './measure-age.ts';
import { MILLISECONDS_PER_SECOND } from './milliseconds-per-second.ts';
import type { TextReader } from './window-texts.tsx';

export const describeMessageAge = (readText: TextReader, sentAt: number, now = Date.now()): string => {
  const { amount, unit } = measureAge(Math.max(0, now - sentAt) / MILLISECONDS_PER_SECOND, 1);
  return readText(`friendlytime.${unit}.ago`, { amount });
};
