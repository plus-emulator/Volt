import type { Badge, BadgeRarity } from '@volt/world';
import type { BadgeDescriber } from '../badge-controls.ts';

export interface BadgeQuery {
  readonly text: string;
  readonly kind: 'all' | 'normal' | 'achievement';
  readonly rarity: 'all' | BadgeRarity;
}

const ACHIEVEMENT_PREFIX = 'ACH_';

const isKept = ({ code, rarity }: Badge, query: BadgeQuery): boolean => {
  const kind = code.startsWith(ACHIEVEMENT_PREFIX) ? 'achievement' : 'normal';
  return (query.kind === 'all' || query.kind === kind) && (query.rarity === 'all' || query.rarity === rarity);
};

export const findBadges = (badges: readonly Badge[], query: BadgeQuery, describe: BadgeDescriber): readonly Badge[] => {
  const wantedText = query.text.trim().toLowerCase();
  return badges.filter(
    (badge) => isKept(badge, query) && `${describe(badge.code).title} ${badge.code}`.toLowerCase().includes(wantedText),
  );
};
