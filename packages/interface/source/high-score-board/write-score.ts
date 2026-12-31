import type { HighScores } from '@volt/world';
import { splitSeconds, writeClockPart, writeDuration } from '../write-duration.ts';

const TIMED_RULES: ReadonlySet<HighScores['rule']> = new Set(['fastestTime', 'longestTime']);

export const isTimed = (rule: HighScores['rule']): boolean => TIMED_RULES.has(rule);

const writeTime = (score: number): string => {
  const [hours, minutes, seconds] = splitSeconds(score);
  return hours > 0 ? [hours, ...[minutes, seconds].map(writeClockPart)].join(':') : writeDuration(score);
};

export const writeScore = (score: number, rule: HighScores['rule']): string =>
  isTimed(rule) ? writeTime(score) : String(score);
