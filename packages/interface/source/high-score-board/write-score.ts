import type { HighScores } from '@volt/world';
import { writeDuration } from '../write-duration.ts';

const TIMED_RULES: ReadonlySet<HighScores['rule']> = new Set(['fastestTime', 'longestTime']);

export const isTimed = (rule: HighScores['rule']): boolean => TIMED_RULES.has(rule);

export const writeScore = (score: number, rule: HighScores['rule']): string =>
  isTimed(rule) ? writeDuration(score) : String(score);
