export type ScoreRule = 'perTeam' | 'mostWins' | 'classic' | 'fastestTime' | 'longestTime';
export type ScorePeriod = 'allTime' | 'daily' | 'weekly' | 'monthly';

interface HighScore {
  readonly score: number;
  readonly playerNames: readonly string[];
}

export interface HighScores {
  readonly rule: ScoreRule;
  readonly period: ScorePeriod;
  readonly scores: readonly HighScore[];
}

export const SCORE_RULES: readonly ScoreRule[] = ['perTeam', 'mostWins', 'classic', 'fastestTime', 'longestTime'];
export const SCORE_PERIODS: readonly ScorePeriod[] = ['allTime', 'daily', 'weekly', 'monthly'];
