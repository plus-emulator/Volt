export const TALENT_TRACK_NAMES = ['citizenship', 'helper'] as const;

export type TalentTrackName = (typeof TALENT_TRACK_NAMES)[number];

export type TalentStatus = 'locked' | 'open' | 'finished';

export interface TalentTask {
  readonly badgeCode: string;
  readonly status: TalentStatus;
  readonly progress: number;
  readonly goal: number;
}

export interface TalentReward {
  readonly productCode: string;
  readonly clubDays: number;
}

export interface TalentLevel {
  readonly level: number;
  readonly status: TalentStatus;
  readonly tasks: readonly TalentTask[];
  readonly perks: readonly string[];
  readonly rewards: readonly TalentReward[];
}

export interface ReachedLevel extends Pick<TalentLevel, 'level' | 'perks' | 'rewards'> {
  readonly trackName: TalentTrackName;
}

export interface TrackStanding {
  readonly level: number;
  readonly highestLevel: number;
}
