import type { BadgeRarity } from './badges.ts';

export type RankingScope = 'allBadges' | 'achievementScore' | BadgeRarity;

export interface RankedPlayer {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly rank: number;
  readonly score: number;
}

export interface BadgeRanking {
  readonly scope: RankingScope;
  readonly players: readonly RankedPlayer[];
  readonly ownRank: RankedPlayer;
  readonly page: number;
  readonly pageSize: number;
  readonly playerCount: number;
}
