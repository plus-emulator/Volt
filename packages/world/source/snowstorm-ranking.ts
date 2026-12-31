export const RANKING_PAGE_SIZE = 8;

export type MatchRankingScope = 'everyone' | 'friends' | 'groups';

export interface MatchRankingRequest {
  readonly scope: MatchRankingScope;
  readonly weeksAgo: number | undefined;
  readonly startRank: number | undefined;
}

export interface RankedContestant {
  readonly id: number;
  readonly rank: number;
  readonly score: number;
  readonly name: string;
  readonly figure: string;
}

export interface MatchRanking {
  readonly scope: MatchRankingScope;
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly ownGroupId?: number | undefined;
  readonly week: RankedWeek | undefined;
}

export interface RankedWeek {
  readonly year: number;
  readonly week: number;
  readonly weeksAgo: number;
  readonly oldestWeek: number;
  readonly minutesToReset: number;
}
