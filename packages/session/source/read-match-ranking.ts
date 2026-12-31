import type { TotalScoresListedPacket, WeeklyScoresListedPacket } from '@volt/protocol';
import type { MatchRanking, MatchRankingScope } from '@volt/world';

interface GroupScores {
  readonly ownGroupId?: number;
}

type ListedScores = Pick<TotalScoresListedPacket, 'entries' | 'entryCount'> & GroupScores;
type WeeklyScores = Omit<WeeklyScoresListedPacket, 'kind'> & GroupScores;

export const readMatchRanking = (
  scope: MatchRankingScope,
  { entries, entryCount, ownGroupId }: ListedScores,
): MatchRanking => ({
  scope,
  entries,
  entryCount,
  ownGroupId,
  week: undefined,
});

export const readWeeklyRanking = (scope: MatchRankingScope, scores: WeeklyScores): MatchRanking => {
  const { minutesToReset, oldestWeek, week, weeksAgo, year } = scores;
  return { ...readMatchRanking(scope, scores), week: { minutesToReset, oldestWeek, week, weeksAgo, year } };
};
