import type { Reward, RewardStatus } from './reward.ts';

export interface DailyTask {
  readonly id: number;
  readonly code: string;
  readonly imageVersion: string;
  readonly isBonus: boolean;
  readonly progress: number;
  readonly goal: number;
  readonly rewards: readonly Reward[];
  readonly rewardStatus: RewardStatus;
  readonly endsAt: number | undefined;
}
