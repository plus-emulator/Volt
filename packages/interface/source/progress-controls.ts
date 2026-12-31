import type { Calendar, EarningSource, Player, Progress, Purse, RankingScope, Reward } from '@volt/world';
import type { BadgeControls } from './badge-controls.ts';
import type { ContentsControls } from './contents-controls.ts';
import type { RewardDescriber } from './load-reward-describer.ts';
import type { NewThingsControls } from './new-things-controls.ts';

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
  readonly openCalendarDoor: (calendar: Calendar, day: number) => void;
  readonly openCalendarDoorAsStaff: (calendar: Calendar, day: number) => void;
  readonly requestBadgeRanking: (scope: RankingScope, page: number) => void;
  readonly requestEarnings: () => void;
  readonly claimEarnings: (source?: EarningSource) => void;
}

export interface ProgressControls {
  readonly player: Player;
  readonly progress: Progress;
  readonly purse: Purse;
  readonly badges: BadgeControls;
  readonly newThings: NewThingsControls;
  readonly hasQuests: boolean;
  readonly hasDailyTasks: boolean;
  readonly ducketLimit: number;
  readonly commands: ProgressCommands;
  readonly loadDescriber: () => Promise<ProgressDescriber>;
  readonly loadQuestDescriber: () => Promise<ProgressDescriber>;
  readonly loadRewardDescriber: (rewards: readonly Reward[]) => Promise<RewardDescriber>;
  readonly loadFurnitureFinder: ContentsControls['loadFurnitureFinder'];
  readonly locateImage: (path: string) => string;
}
