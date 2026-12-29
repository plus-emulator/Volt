import type { TotalScoresListedPacket, WeeklyScoresListedPacket } from '@volt/protocol';
import type { MatchRanking, MatchRankingScope } from '@volt/world';

type ListedScores = Pick<TotalScoresListedPacket, 'entries' | 'entryCount'>;
type WeeklyScores = Omit<WeeklyScoresListedPacket, 'kind'>;

export const readMatchRanking = (scope: MatchRankingScope, { entries, entryCount }: ListedScores): MatchRanking => ({
  scope,
  entries,
  entryCount,
  week: undefined,
});

export const readWeeklyRanking = (scope: MatchRankingScope, scores: WeeklyScores): MatchRanking => {
  const { minutesToReset, oldestWeek, weeksAgo } = scores;
  return { ...readMatchRanking(scope, scores), week: { minutesToReset, oldestWeek, weeksAgo } };
};
