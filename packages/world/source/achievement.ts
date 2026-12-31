export interface Achievement {
  readonly id: number;
  readonly level: number;
  readonly levelCount: number;
  readonly badgeCode: string;
  readonly levelStart: number;
  readonly progress: number;
  readonly goal: number;
  readonly rewardAmount: number;
  readonly rewardPointsType: number;
  readonly isFinished: boolean;
  readonly category: string;
  readonly state: number;
}

const LEVEL_IN_CODE = /\d+$/;
const FIRST_LEVEL = 1;

const nameBadgeAt = (badgeCode: string, findLevel: (level: number) => number): string =>
  badgeCode.replace(LEVEL_IN_CODE, (level) => String(Math.max(FIRST_LEVEL, findLevel(Number(level)))));

export const findFirstBadge = ({ badgeCode }: Achievement): string => nameBadgeAt(badgeCode, () => FIRST_LEVEL);

export const findReachedBadge = ({ badgeCode, isFinished, levelCount }: Achievement): string =>
  isFinished || levelCount === FIRST_LEVEL ? badgeCode : nameBadgeAt(badgeCode, (level) => level - 1);

export const countReachedLevels = ({ isFinished, level }: Achievement): number => (isFinished ? level : level - 1);
