import type { MatchStatus, OwnContestant } from '@volt/interface';
import type { ArenaState } from '@volt/snowstorm';
import type { MatchNews } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { findContestant } from './find-contestant.ts';

const MILLISECONDS_PER_SECOND = 1000;
const SHOWN_FACTS = ['hitPoints', 'score', 'snowballCount', 'isMaking'] as const;
const NOT_STARTED: MatchStatus = { own: undefined, teamScores: [0, 0], startsAt: undefined, endsAt: undefined };

interface StatusFollower {
  readonly status: Accessor<MatchStatus>;
  readonly followNews: (news: MatchNews) => void;
  readonly followState: (state: ArenaState) => void;
}

const describeOwn = (state: ArenaState, playerId: number): OwnContestant | undefined => {
  const own = findContestant(state, playerId);
  if (!own) return undefined;
  const { activity, hitPoints, score, snowballCount, team } = own;
  return { hitPoints, score, snowballCount, team, isMaking: activity === 'making' };
};

const isSameOwn = (first: OwnContestant | undefined, second: OwnContestant | undefined): boolean =>
  SHOWN_FACTS.every((fact) => first?.[fact] === second?.[fact]);

const isSameStatus = (first: MatchStatus, second: MatchStatus): boolean =>
  first.startsAt === second.startsAt &&
  first.endsAt === second.endsAt &&
  first.teamScores.every((score, team) => score === second.teamScores[team]) &&
  isSameOwn(first.own, second.own);

const findEnd = (seconds: number): number => performance.now() + seconds * MILLISECONDS_PER_SECOND;

export const createMatchStatus = (ownPlayerId: number): StatusFollower => {
  const [status, setStatus] = createSignal(NOT_STARTED, { equals: isSameStatus });
  const change = (changed: Partial<MatchStatus>): void => {
    setStatus((shown) => ({ ...shown, ...changed }));
  };
  return {
    status,
    followNews: (news) => {
      if (news.kind === 'countdown') change({ startsAt: findEnd(news.seconds) });
      if (news.kind === 'started') change({ startsAt: undefined, endsAt: findEnd(news.seconds) });
      if (news.kind === 'restored') change({ startsAt: undefined, endsAt: findEnd(news.secondsLeft) });
    },
    followState: (state) => change({ own: describeOwn(state, ownPlayerId), teamScores: state.teamScores }),
  };
};
