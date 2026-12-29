import type { Badge, BadgeRarity } from '@volt/world';
import type { BadgeDescriber } from '../badge-controls.ts';

export type BadgeFilter = 'everything' | 'achievements' | 'others' | BadgeRarity;

export interface BadgeQuery {
  readonly text: string;
  readonly filter: BadgeFilter;
}

const ACHIEVEMENT_PREFIX = 'ACH_';

const isKept = ({ code, rarity }: Badge, filter: BadgeFilter): boolean => {
  if (filter === 'everything') return true;
  if (filter === 'achievements') return code.startsWith(ACHIEVEMENT_PREFIX);
  if (filter === 'others') return !code.startsWith(ACHIEVEMENT_PREFIX);
  return rarity === filter;
};

export const findBadges = (
  badges: readonly Badge[],
  { filter, text }: BadgeQuery,
  describe: BadgeDescriber,
): readonly Badge[] => {
  const wantedText = text.trim().toLowerCase();
  return badges.filter(
    (badge) =>
      isKept(badge, filter) && `${describe(badge.code).title} ${badge.code}`.toLowerCase().includes(wantedText),
  );
};
