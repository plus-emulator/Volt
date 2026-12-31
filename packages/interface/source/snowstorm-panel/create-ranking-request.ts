import { type MatchRanking, RANKING_PAGE_SIZE, type RankedContestant } from '@volt/world';
import { type Accessor, createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';

type RankingRequest = Parameters<SnowstormControls['commands']['requestRanking']>[0];

export interface RankingPage {
  readonly entries: readonly RankedContestant[];
  readonly hasHigherPlaces: boolean;
  readonly hasLowerPlaces: boolean;
}

interface OngoingRequest {
  readonly request: Accessor<RankingRequest>;
  readonly shown: Accessor<MatchRanking | undefined>;
  readonly page: Accessor<RankingPage>;
  readonly choose: (changed: Partial<RankingRequest>) => void;
  readonly turn: (pageCount: number) => void;
}

const PLACES_BEFORE_PAGE = 20;

const isAnswer = (ranking: MatchRanking, { scope, weeksAgo }: RankingRequest): boolean =>
  ranking.scope === scope && ranking.week?.weeksAgo === weeksAgo;

const findListedPlace = (ranking: MatchRanking | undefined): number => (ranking?.entries[0]?.rank ?? 1) - 1;

export const createRankingRequest = ({ commands, snowstorm }: SnowstormControls): OngoingRequest => {
  const ranking = followSource(snowstorm, ({ facts }) => facts.ranking);
  const [request, setRequest] = createSignal<RankingRequest>({
    scope: 'everyone',
    weeksAgo: 0,
    startRank: undefined,
  });
  const [outdated, setOutdated] = createSignal<MatchRanking>();
  const [wantedPlace, setWantedPlace] = createSignal<number>();
  const shown = () => {
    const answer = ranking();
    return answer && answer !== outdated() && isAnswer(answer, request()) ? answer : undefined;
  };
  const firstPlace = () => Math.max(wantedPlace() ?? 0, findListedPlace(shown()));
  const page = createMemo((): RankingPage => {
    const start = firstPlace() - findListedPlace(shown());
    return {
      entries: shown()?.entries.slice(start, start + RANKING_PAGE_SIZE) ?? [],
      hasHigherPlaces: firstPlace() > 0,
      hasLowerPlaces: firstPlace() + RANKING_PAGE_SIZE < (shown()?.entryCount ?? 0),
    };
  });
  const ask = (wanted: RankingRequest): void => {
    setOutdated(ranking());
    setRequest(wanted);
    commands.requestRanking(wanted);
  };
  const choose = (changed: Partial<RankingRequest>): void => {
    setWantedPlace(undefined);
    ask({ ...request(), ...changed, startRank: undefined });
  };
  const turn = (pageCount: number): void => {
    const place = Math.max(firstPlace() + pageCount * RANKING_PAGE_SIZE, 0);
    const listedPlace = findListedPlace(shown());
    const listedEnd = listedPlace + (shown()?.entries.length ?? 0);
    const neededEnd = Math.min(place + RANKING_PAGE_SIZE, shown()?.entryCount ?? 0);
    setWantedPlace(place);
    if (place < listedPlace || neededEnd > listedEnd) {
      ask({ ...request(), startRank: Math.max(place + 1 - PLACES_BEFORE_PAGE, 1) });
    }
  };
  onSettled(() => commands.requestRanking(request()));
  return { request, shown, page, choose, turn };
};
