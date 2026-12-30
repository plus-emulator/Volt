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

export const countReachedLevels = ({ isFinished, level }: Achievement): number => (isFinished ? level : level - 1);
