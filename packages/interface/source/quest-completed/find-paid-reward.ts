import type { Quest } from '@volt/world';

export const findPaidReward = ({ reward }: Quest) =>
  reward.kind === 'currency' && reward.pointsType >= 0 && reward.amount > 0 ? reward : undefined;
