export interface Achievement {
  readonly id: number;
  readonly level: number;
  readonly levelCount: number;
  readonly badgeCode: string;
  readonly progress: number;
  readonly goal: number;
  readonly rewardAmount: number;
  readonly rewardPointsType: number;
  readonly isFinished: boolean;
  readonly category: string;
  readonly state: number;
}

const ARCHIVED = 2;
const CONTROLLED_BY_WIRED = 4;
export const WIRED_GAMES = 'wired_games';

export const findShownCategory = ({ category, state }: Achievement): string | undefined => {
  if (state === ARCHIVED) return 'archive';
  return state === CONTROLLED_BY_WIRED && category !== WIRED_GAMES ? undefined : category;
};

export const countReachedLevels = ({ isFinished, level }: Achievement): number => (isFinished ? level : level - 1);
