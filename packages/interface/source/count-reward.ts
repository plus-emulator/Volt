import type { Reward } from '@volt/world';

export const countReward = (reward: Reward): number => ('amount' in reward ? reward.amount : 1);
