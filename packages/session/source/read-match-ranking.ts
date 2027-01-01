import type { TotalScoresListedPacket, WeeklyScoresListedPacket } from '@volt/protocol';
import type { MatchRanking, MatchRankingScope } from '@volt/world';
import { addSeconds } from './add-seconds.ts';

const SECONDS_PER_MINUTE = 60;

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

export const readWeeklyRanking = (scope: MatchRankingScope, scores: WeeklyScores, now: number): MatchRanking => {
  const { minutesToReset, oldestWeek, week, weeksAgo, year } = scores;
  const resetsAt = addSeconds(now, minutesToReset * SECONDS_PER_MINUTE);
  return { ...readMatchRanking(scope, scores), week: { resetsAt, oldestWeek, week, weeksAgo, year } };
};
