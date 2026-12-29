import { BADGE_RARITIES, type RankingScope } from '@volt/world';

interface NumberedScope {
  readonly scope: number;
  readonly rarity: number;
}

const ALL_BADGES = 0;
const BADGES_OF_RARITY = 1;
const ACHIEVEMENT_SCORE = 2;

export const writeRankingScope = (scope: RankingScope): NumberedScope => {
  if (scope === 'allBadges') return { scope: ALL_BADGES, rarity: 0 };
  if (scope === 'achievementScore') return { scope: ACHIEVEMENT_SCORE, rarity: 0 };
  return { scope: BADGES_OF_RARITY, rarity: BADGE_RARITIES.indexOf(scope) };
};

export const readRankingScope = ({ rarity, scope }: NumberedScope): RankingScope => {
  if (scope === ACHIEVEMENT_SCORE) return 'achievementScore';
  return (scope === BADGES_OF_RARITY && BADGE_RARITIES[rarity]) || 'allBadges';
};
