import { type MatchRanking, RANKING_PAGE_SIZE } from '@volt/world';
import { type Accessor, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';

type RankingRequest = Parameters<SnowstormControls['commands']['requestRanking']>[0];

interface OngoingRequest {
  readonly request: Accessor<RankingRequest>;
  readonly shown: Accessor<MatchRanking | undefined>;
  readonly pageNumber: Accessor<number>;
  readonly choose: (changed: Partial<RankingRequest>) => void;
  readonly turnTo: (pageNumber: number) => void;
}

export const ROWS_PER_PAGE = 8;
export const PAGES_PER_REQUEST = RANKING_PAGE_SIZE / ROWS_PER_PAGE;

const isAnswer = (ranking: MatchRanking, { scope, weeksAgo }: RankingRequest): boolean =>
  ranking.scope === scope && ranking.week?.weeksAgo === weeksAgo;

export const createRankingRequest = ({ commands, snowstorm }: SnowstormControls): OngoingRequest => {
  const ranking = followSource(snowstorm, ({ facts }) => facts.ranking);
  const [request, setRequest] = createSignal<RankingRequest>({ scope: 'everyone', weeksAgo: 0, pageNumber: 0 });
  const [outdated, setOutdated] = createSignal<MatchRanking>();
  const [pageNumber, setPageNumber] = createSignal(0);
  const shown = () => {
    const answer = ranking();
    return answer && answer !== outdated() && isAnswer(answer, request()) ? answer : undefined;
  };
  const ask = (wanted: RankingRequest): void => {
    setOutdated(ranking());
    setRequest(wanted);
    commands.requestRanking(wanted);
  };
  const choose = (changed: Partial<RankingRequest>): void => {
    setPageNumber(0);
    ask({ ...request(), ...changed, pageNumber: 0 });
  };
  const turnTo = (wantedPage: number): void => {
    setPageNumber(wantedPage);
    const requestPage = Math.floor(wantedPage / PAGES_PER_REQUEST);
    if (requestPage !== request().pageNumber) ask({ ...request(), pageNumber: requestPage });
  };
  onSettled(() => commands.requestRanking(request()));
  return { request, shown, pageNumber, choose, turnTo };
};
