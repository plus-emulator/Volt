import type { SentReward } from '@volt/protocol';
import type { Reward } from '@volt/world';

type RewardReader = (reward: SentReward) => Reward;

const REWARD_READERS: Readonly<Record<number, RewardReader>> = {
  0: ({ amount, code }) => ({ kind: 'wall', typeId: Number(code), amount }),
  1: ({ amount, code }) => ({ kind: 'floor', typeId: Number(code), amount }),
  4: ({ code }) => ({ kind: 'badge', code }),
  6: ({ amount }) => ({ kind: 'bot', amount }),
  8: ({ amount, code }) => ({ kind: 'currency', pointsType: Number(code), amount }),
  10: ({ amount }) => ({ kind: 'pet', amount }),
  12: ({ amount, code }) => ({
    kind: 'habbicon',
    habbiconId: /^[1-9]\d{0,8}$/.test(code) ? Number(code) : undefined,
    amount,
  }),
};

export const readReward = (sent: SentReward): Reward | undefined => REWARD_READERS[sent.productType]?.(sent);

export const readRewards = (sent: readonly SentReward[]): readonly Reward[] =>
  sent.map(readReward).filter((reward) => reward !== undefined);
