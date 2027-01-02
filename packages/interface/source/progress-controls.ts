import type { Calendar, EarningSource, Progress, RankingScope, Reward } from '@volt/world';
import type { RewardDescriber } from './load-reward-describer.ts';

export interface ProgressText {
  readonly title: string;
  readonly text: string;
  readonly hint: string;
  readonly completion: string;
  readonly searchTag: string;
}

export type ProgressDescriber = (key: string) => ProgressText;

interface ProgressCommands {
  readonly requestAchievements: () => void;
  readonly requestQuests: () => void;
  readonly startQuest: (questId: number) => void;
  readonly startNextQuest: () => void;
  readonly cancelQuest: (questId: number) => void;
  readonly requestDailyTasks: () => void;
  readonly claimDailyTask: (taskId: number) => void;
  readonly claimTrackReward: (trackId: string, rewardId: string) => void;
  readonly buyPremium: (trackId: string) => void;
  readonly requestTalentTracks: () => void;
  readonly checkCitizenship: () => void;
  readonly openCalendarDoor: (calendar: Calendar, day: number) => void;
  readonly openCalendarDoorAsStaff: (calendar: Calendar, day: number) => void;
  readonly requestBadgeRanking: (scope: RankingScope, page: number) => void;
  readonly requestEarnings: () => void;
  readonly claimEarnings: (source?: EarningSource) => void;
}

export interface ProgressControls {
  readonly progress: Progress;
  readonly hasQuests: boolean;
  readonly hasDailyTasks: boolean;
  readonly isCitizenshipPromoted: boolean;
  readonly ducketLimit: number;
  readonly commands: ProgressCommands;
  readonly loadDescriber: () => Promise<ProgressDescriber>;
  readonly loadQuestDescriber: () => Promise<ProgressDescriber>;
  readonly loadRewardDescriber: (rewards: readonly Reward[]) => Promise<RewardDescriber>;
}
