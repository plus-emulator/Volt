import type { CommunityGoal } from '@volt/world';

type NeedlePlace = Pick<CommunityGoal, 'level' | 'percentToNextLevel' | 'scoreToNextLevel'>;

export const LEVEL_FRAMES = [0, 8, 16, 23] as const;
const SIDE_FRAMES = [0, 0, 4.75, 11.5, 16.25, 23, 23] as const;
const MIDDLE_SIDE = 3;
const ROUNDING_ROOM = 0.001;

export const findLevelFrame = ({ level, percentToNextLevel }: NeedlePlace): number => {
  const start = LEVEL_FRAMES[Math.min(level, LEVEL_FRAMES.length - 1)] ?? 0;
  const end = LEVEL_FRAMES[level + 1] ?? start;
  return start + Math.floor((percentToNextLevel * (end - start + ROUNDING_ROOM)) / 100);
};

export const findSideFrame = ({ level, percentToNextLevel, scoreToNextLevel }: NeedlePlace): number => {
  const place = Math.min(Math.max(level + MIDDLE_SIDE, 0), SIDE_FRAMES.length - 1);
  const start = SIDE_FRAMES[place] ?? 0;
  const end = SIDE_FRAMES[place + (scoreToNextLevel < 0 ? -1 : 1)] ?? start;
  return Math.round(start + ((end - start) * percentToNextLevel) / 100);
};
