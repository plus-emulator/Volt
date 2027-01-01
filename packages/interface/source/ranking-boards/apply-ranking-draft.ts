import { countRankingPages, openRanking, type ShownRanking } from '@volt/world';
import type { RankingDraft } from '../ranking-draft.ts';

export const NEW_RANKING = 0;

const openNewRanking = ({ ranking }: RankingDraft): ShownRanking => ({
  ...openRanking({ ...ranking, revision: 0 }, ranking.firstVariableId),
  rowCount: 0,
});

const fillRanking = (shown: ShownRanking, { ranking }: RankingDraft): ShownRanking =>
  countRankingPages({
    ...shown,
    ...ranking,
    choices: shown.choices.map(
      (choice) => ranking.choices.find(({ variableId }) => variableId === choice.variableId) ?? choice,
    ),
  });

export const applyRankingDraft = (
  rankings: readonly ShownRanking[],
  draft: RankingDraft | undefined,
): readonly ShownRanking[] => {
  if (!draft) return rankings;
  if (draft.ranking.id === NEW_RANKING) return [...rankings, openNewRanking(draft)];
  return rankings.map((shown) => (shown.id === draft.ranking.id ? fillRanking(shown, draft) : shown));
};
