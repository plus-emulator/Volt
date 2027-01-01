import type { RankingScope } from '@volt/world';
import type { Frame } from '../panel/frames.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

type RarityScope = 'uncommon' | 'rare' | 'epic' | 'mythical' | 'legendary' | 'unique';

export interface BadgeRankingChoice {
  readonly value: RankingScope;
  readonly frame: Frame;
  readonly emblem: string;
  readonly rowEmblem: string;
  readonly option: WindowTextKey;
  readonly explanation: WindowTextKey;
  readonly title: WindowTextKey;
  readonly rarity?: WindowTextKey;
}

const chooseRarity = (value: RarityScope, rowEmblem: string): BadgeRankingChoice => ({
  value,
  frame: `ranking-${value}`,
  emblem: `${rowEmblem}-extended`,
  rowEmblem,
  option: 'badge_leaderboard.option.rarity',
  explanation: `badge_leaderboard.info.rarity.${value}`,
  title: 'badge_leaderboard.title.rarity',
  rarity: `badge.rarity.${value}`,
});

export const BADGE_RANKING_CHOICES: readonly [BadgeRankingChoice, ...BadgeRankingChoice[]] = [
  {
    value: 'allBadges',
    frame: 'ranking-all',
    emblem: 'ranking',
    rowEmblem: 'ranking',
    option: 'badge_leaderboard.option.total_badges',
    explanation: 'badge_leaderboard.info.total_badges',
    title: 'badge_leaderboard.title.total_badges',
  },
  {
    value: 'achievementScore',
    frame: 'ranking-achievement',
    emblem: 'ranking-achievement-extended',
    rowEmblem: 'ranking-achievement',
    option: 'badge_leaderboard.option.achievement_level',
    explanation: 'badge_leaderboard.info.achievement_level',
    title: 'badge_leaderboard.title.achievement_level',
  },
  chooseRarity('uncommon', 'ranking_uncommon'),
  chooseRarity('rare', 'ranking_rare'),
  chooseRarity('epic', 'ranking_very_rare'),
  chooseRarity('mythical', 'ranking_mythical'),
  chooseRarity('legendary', 'ranking_legendary'),
  chooseRarity('unique', 'ranking_unique'),
];
