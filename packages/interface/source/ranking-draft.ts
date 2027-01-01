import type { Ranking, RankingPlace } from '@volt/world';

export interface RankingDraft {
  readonly ranking: Omit<Ranking, 'revision'>;
  readonly onMove: (place: RankingPlace) => void;
}
