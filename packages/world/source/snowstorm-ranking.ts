export const RANKING_PAGE_SIZE = 50;

export type MatchRankingScope = 'everyone' | 'friends' | 'groups';

export interface MatchRankingRequest {
  readonly scope: MatchRankingScope;
  readonly weeksAgo: number | undefined;
  readonly pageNumber: number;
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
  readonly week: RankedWeek | undefined;
}

export interface RankedWeek {
  readonly weeksAgo: number;
  readonly oldestWeek: number;
  readonly minutesToReset: number;
}
