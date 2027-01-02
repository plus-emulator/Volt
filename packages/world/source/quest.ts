import type { Reward } from './reward.ts';

export interface Quest {
  readonly id: number;
  readonly category: string;
  readonly name: string;
  readonly actionName: string;
  readonly imageVersion: string;
  readonly isActive: boolean;
  readonly progress: number;
  readonly goal: number;
  readonly reward: Reward;
  readonly finishedCount: number;
  readonly questCount: number;
  readonly order: number;
  readonly chainCode: string;
  readonly isEasy: boolean;
  readonly endsAt: number | undefined;
}

export interface QuestCategory {
  readonly name: string;
  readonly quest: Quest | undefined;
}
