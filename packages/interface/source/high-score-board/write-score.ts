import type { HighScores } from '@volt/world';

const SECONDS_PER_MINUTE = 60;

const TIMED_RULES: ReadonlySet<HighScores['rule']> = new Set(['fastestTime', 'longestTime']);

const writeDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(minutes / SECONDS_PER_MINUTE);
  const parts = hours > 0 ? [hours, minutes % SECONDS_PER_MINUTE] : [minutes];
  return [...parts, seconds % SECONDS_PER_MINUTE].map((part) => String(part).padStart(2, '0')).join(':');
};

export const isTimed = (rule: HighScores['rule']): boolean => TIMED_RULES.has(rule);

export const writeScore = (score: number, rule: HighScores['rule']): string =>
  isTimed(rule) ? writeDuration(score) : String(score);
