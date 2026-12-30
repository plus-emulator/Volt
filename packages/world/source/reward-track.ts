import type { Reward, RewardStatus } from './reward.ts';

interface TaskLevel {
  readonly goal: number;
  readonly trackPoints: number;
  readonly isPremium: boolean;
}

export interface TrackTask {
  readonly id: string;
  readonly actionType: string;
  readonly progress: number;
  readonly isPremium: boolean;
  readonly levels: readonly TaskLevel[];
}

export interface TrackReward {
  readonly id: string;
  readonly requiredPoints: number;
  readonly reward: Reward;
  readonly isPremium: boolean;
  readonly isClaimed: boolean;
}

export interface PremiumOffer {
  readonly boost: number;
  readonly instantPoints: number;
  readonly credits: number;
  readonly diamonds: number;
}

export interface RewardTrack {
  readonly id: string;
  readonly points: number;
  readonly hasPremium: boolean;
  readonly premiumOffer: PremiumOffer | undefined;
  readonly tasks: readonly TrackTask[];
  readonly rewards: readonly TrackReward[];
}

export const findRewardStatus = (
  { hasPremium, points }: RewardTrack,
  { isClaimed, isPremium, requiredPoints }: TrackReward,
): RewardStatus => {
  if (isClaimed) return 'claimed';
  return points >= requiredPoints && (hasPremium || !isPremium) ? 'ready' : 'ahead';
};

export const isTaskComplete = ({ levels, progress }: TrackTask): boolean =>
  levels.every(({ goal }) => progress >= goal);

export const findTaskLevel = ({ levels, progress }: TrackTask): number => {
  const unfinished = levels.findIndex(({ goal }) => progress < goal);
  return unfinished === -1 ? levels.length - 1 : unfinished;
};

export const countReadyRewards = (track: RewardTrack): number =>
  track.rewards.filter((reward) => findRewardStatus(track, reward) === 'ready').length;

export const advanceTask = (track: RewardTrack, taskId: string, progress: number): readonly TrackTask[] =>
  track.tasks.map((task) => (task.id === taskId ? { ...task, progress } : task));

export const claimReward = (track: RewardTrack, rewardId: string): readonly TrackReward[] =>
  track.rewards.map((reward) => (reward.id === rewardId ? { ...reward, isClaimed: true } : reward));
