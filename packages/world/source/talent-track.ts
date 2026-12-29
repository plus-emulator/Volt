export type TalentStatus = 'locked' | 'open' | 'finished';

export interface TalentTask {
  readonly badgeCode: string;
  readonly status: TalentStatus;
  readonly progress: number;
  readonly goal: number;
}

export interface TalentLevel {
  readonly level: number;
  readonly status: TalentStatus;
  readonly tasks: readonly TalentTask[];
  readonly perks: readonly string[];
  readonly furnitureNames: readonly string[];
}
