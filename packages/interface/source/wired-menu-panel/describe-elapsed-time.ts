import type { WiredTextReader } from '../wired-texts.tsx';

const UNITS = [
  ['years', 31_536_000],
  ['months', 2_592_000],
  ['days', 86_400],
  ['hours', 3600],
  ['minutes', 60],
  ['seconds', 1],
] as const;
const LEAST_UNITS = 3;

export const describeElapsedTime = (text: WiredTextReader, milliseconds: number): string => {
  const seconds = milliseconds / 1000;
  const [unit, unitSeconds] = UNITS.find(([, length]) => seconds > length * LEAST_UNITS) ?? UNITS[5];
  return text(`friendlytime.${unit}.ago`, { amount: Math.round(seconds / unitSeconds) });
};
