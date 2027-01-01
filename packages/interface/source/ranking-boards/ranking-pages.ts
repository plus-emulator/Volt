import type { RankingRow, ShownRanking } from '@volt/world';

export interface PagedRanking extends ShownRanking {
  readonly pageNumber: number;
  readonly pageCount: number;
}

const ROWS_PER_PART = 50;

export const openRankingPage = (ranking: ShownRanking, wantedPage: number): PagedRanking => {
  const pageCount = Math.max(1, Math.ceil((ranking.rowCount ?? 0) / ranking.pageSize));
  return { ...ranking, pageCount, pageNumber: Math.min(wantedPage, pageCount - 1) };
};

export const listRankingParts = ({ pageNumber, pageSize }: PagedRanking): readonly number[] => {
  const firstRow = pageNumber * pageSize;
  const firstPart = Math.floor(firstRow / ROWS_PER_PART);
  const lastPart = Math.floor((firstRow + pageSize - 1) / ROWS_PER_PART);
  return firstPart === lastPart ? [firstPart] : [firstPart, lastPart];
};

export const hasRankingPage = (shown: PagedRanking): boolean =>
  listRankingParts(shown).every((part) => shown.parts.has(part));

export const listRankingRows = (shown: PagedRanking): readonly RankingRow[] => {
  const firstRank = shown.pageNumber * shown.pageSize + 1;
  return listRankingParts(shown)
    .flatMap((part) => shown.parts.get(part) ?? [])
    .filter(({ rank }) => rank >= firstRank && rank < firstRank + shown.pageSize);
};
