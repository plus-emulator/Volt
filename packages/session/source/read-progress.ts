import type {
  Achievement as SentAchievement,
  DailyTask as SentTask,
  Earning as SentEarning,
  Quest as SentQuest,
  RewardTrack as SentTrack,
  TalentLevel as SentTalentLevel,
} from '@volt/protocol';
import {
  type Achievement,
  type DailyTask,
  type EarnedAmounts,
  type EarnedKind,
  type Earning,
  EARNING_SOURCES,
  type Quest,
  type QuestCategory,
  type RewardStatus,
  type RewardTrack,
  type TalentLevel,
  type TalentStatus,
  TRACK_THEMES,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { readReward, readRewards } from './read-reward.ts';
import { keepImageName } from './image-names.ts';

const REWARD_STATUSES: readonly RewardStatus[] = ['ahead', 'ready', 'claimed'];
const TALENT_STATUSES: readonly TalentStatus[] = ['locked', 'open', 'finished'];
const EARNED_KINDS: readonly EarnedKind[] = ['duckets', 'credits'];
const NO_QUEST_ID = 0;

const readEnd = (secondsLeft: number): number => addSeconds(Date.now(), secondsLeft);

const readTalentStatus = (status: number): TalentStatus => TALENT_STATUSES[status] ?? 'locked';

export const readRewardStatus = (status: number): RewardStatus => REWARD_STATUSES[status] ?? 'ahead';

const QUEST_WORD = /^\w*$/;

const readQuestWord = (word: string): string => (QUEST_WORD.test(word) ? word : '');

export const readAchievement = (sent: SentAchievement): Achievement => ({
  ...sent,
  category: readQuestWord(sent.category),
});

export const readQuest = ({
  category,
  chainCode,
  imageVersion,
  name,
  rewardAmount,
  rewardPointsType,
  secondsLeft,
  ...details
}: SentQuest): Quest => ({
  ...details,
  category: readQuestWord(category),
  name: readQuestWord(name),
  imageVersion: readQuestWord(imageVersion),
  chainCode: readQuestWord(chainCode),
  reward: { kind: 'currency', pointsType: rewardPointsType, amount: rewardAmount },
  endsAt: secondsLeft === undefined ? undefined : readEnd(secondsLeft),
});

export const readQuestCategory = (sent: SentQuest): QuestCategory => ({
  name: readQuestWord(sent.category),
  quest: sent.id === NO_QUEST_ID ? undefined : readQuest(sent),
});

export const readDailyTask = ({
  code,
  imageVersion,
  rewards,
  secondsLeft,
  status,
  ...details
}: SentTask): DailyTask => ({
  ...details,
  code: keepImageName(code),
  imageVersion: keepImageName(imageVersion),
  rewards: readRewards(rewards),
  rewardStatus: readRewardStatus(status),
  endsAt: secondsLeft < 0 ? undefined : readEnd(secondsLeft),
});

export const readRewardTrack = ({ rewards, tasks, theme, ...details }: SentTrack): RewardTrack => ({
  ...details,
  theme: TRACK_THEMES.find((known) => known === theme) ?? 'blue',
  tasks: tasks.map((task) => ({ ...task, actionType: keepImageName(task.actionType.toLowerCase()) })),
  rewards: rewards.flatMap((sent) => {
    const reward = readReward(sent);
    const { id, isClaimed, isPremium, requiredPoints } = sent;
    return reward ? [{ id, isClaimed, isPremium, requiredPoints, reward }] : [];
  }),
});

export const readTalentLevel = ({ level, perks, rewards, status, tasks }: SentTalentLevel): TalentLevel => ({
  level,
  status: readTalentStatus(status),
  tasks: tasks.map((task) => ({ ...task, status: readTalentStatus(task.status) })),
  perks,
  rewards,
});

const countEarned = (earned: readonly SentEarning[]): EarnedAmounts => {
  const add = (wanted: EarnedKind): number =>
    earned.reduce((sum, { amount, currency }) => (EARNED_KINDS[currency] === wanted ? sum + amount : sum), 0);
  return {
    duckets: add('duckets'),
    credits: add('credits'),
    products: earned.filter(({ productCode }) => productCode !== '').length,
  };
};

export const readEarnings = (earnings: readonly SentEarning[]): readonly Earning[] =>
  [...Map.groupBy(earnings, ({ category }) => category)].flatMap(([category, earned]) => {
    const source = EARNING_SOURCES[category];
    const amounts = countEarned(earned);
    return source && Object.values(amounts).some((amount) => amount > 0) ? [{ source, amounts }] : [];
  });
