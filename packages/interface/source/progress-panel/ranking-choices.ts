import type { RankingScope } from '@volt/world';
import type { Frame } from '../panel/frames.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

type RarityScope = 'uncommon' | 'rare' | 'epic' | 'mythical' | 'legendary' | 'unique';

export interface RankingChoice {
  readonly value: RankingScope;
  readonly frame: Frame;
  readonly emblem: string;
  readonly option: WindowTextKey;
  readonly explanation: WindowTextKey;
  readonly title: WindowTextKey;
  readonly rarity?: WindowTextKey;
}

const chooseRarity = (value: RarityScope, emblem: string): RankingChoice => ({
  value,
  frame: `ranking-${value}`,
  emblem,
  option: 'badge_leaderboard.option.rarity',
  explanation: `badge_leaderboard.info.rarity.${value}`,
  title: 'badge_leaderboard.title.rarity',
  rarity: `badge.rarity.${value}`,
});

export const RANKING_CHOICES: readonly [RankingChoice, ...RankingChoice[]] = [
  {
    value: 'allBadges',
    frame: 'ranking-all',
    emblem: 'ranking',
    option: 'badge_leaderboard.option.total_badges',
    explanation: 'badge_leaderboard.info.total_badges',
    title: 'badge_leaderboard.title.total_badges',
  },
  {
    value: 'achievementScore',
    frame: 'ranking-achievement',
    emblem: 'ranking-achievement-extended',
    option: 'badge_leaderboard.option.achievement_level',
    explanation: 'badge_leaderboard.info.achievement_level',
    title: 'badge_leaderboard.title.achievement_level',
  },
  chooseRarity('uncommon', 'ranking_uncommon-extended'),
  chooseRarity('rare', 'ranking_rare-extended'),
  chooseRarity('epic', 'ranking_very_rare-extended'),
  chooseRarity('mythical', 'ranking_mythical-extended'),
  chooseRarity('legendary', 'ranking_legendary-extended'),
  chooseRarity('unique', 'ranking_unique-extended'),
];
