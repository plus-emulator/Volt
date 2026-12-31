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
  CREDITS_TYPE,
  type DailyTask,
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
const EARNED_POINTS_TYPES: readonly number[] = [0, CREDITS_TYPE];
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
  reward: { kind: 'currency', pointsType: rewardPointsType, amount: rewardAmount },
  endsAt: secondsLeft === undefined ? undefined : readEnd(secondsLeft),
});

export const readQuestCategory = (sent: SentQuest): QuestCategory => ({
  name: readQuestWord(sent.category),
  quest: sent.id === NO_QUEST_ID ? undefined : readQuest(sent),
});

export const readDailyTask = ({ rewards, secondsLeft, status, ...details }: SentTask): DailyTask => ({
  ...details,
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
  furnitureNames: rewards.map(({ productCode }) => productCode),
});

export const readEarnings = (earnings: readonly SentEarning[]): readonly Earning[] =>
  [...Map.groupBy(earnings, ({ category }) => category)].flatMap(([category, earned]) => {
    const source = EARNING_SOURCES[category];
    const rewards = earned.map(
      ({ amount, currency }) => ({ kind: 'currency', pointsType: EARNED_POINTS_TYPES[currency] ?? 0, amount }) as const,
    );
    return source ? [{ source, rewards }] : [];
  });
