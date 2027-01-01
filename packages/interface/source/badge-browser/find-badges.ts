import { type Badge, BADGE_RARITIES, type BadgeRarity } from '@volt/world';
import type { BadgeDescriber } from '../badge-controls.ts';

export interface BadgeQuery {
  readonly text: string;
  readonly kind: 'all' | 'normal' | 'achievement';
  readonly rarity: 'all' | BadgeRarity;
}

const ACHIEVEMENT_PREFIX = 'ACH_';

const LEVEL = /\d+/;

const readLevel = (code: string): number => Number(LEVEL.exec(code)?.[0] ?? 0);

const keepHighestLevels = (badges: readonly Badge[]): readonly Badge[] => {
  const highestLevels = new Map<string, number>();
  for (const { code } of badges) {
    const name = code.replace(LEVEL, '');
    highestLevels.set(name, Math.max(readLevel(code), highestLevels.get(name) ?? 0));
  }
  return badges.filter(
    ({ code }) =>
      !code.startsWith(ACHIEVEMENT_PREFIX) || readLevel(code) === highestLevels.get(code.replace(LEVEL, '')),
  );
};

export const listRarities = (badges: readonly Badge[]): readonly BadgeRarity[] =>
  BADGE_RARITIES.filter((rarity) => badges.some((badge) => badge.rarity === rarity));

const isKept = ({ code, rarity }: Badge, query: BadgeQuery): boolean => {
  const kind = code.startsWith(ACHIEVEMENT_PREFIX) ? 'achievement' : 'normal';
  return (query.kind === 'all' || query.kind === kind) && (query.rarity === 'all' || query.rarity === rarity);
};

export const findBadges = (badges: readonly Badge[], query: BadgeQuery, describe: BadgeDescriber): readonly Badge[] => {
  const wantedText = query.text.trim().toLowerCase();
  return keepHighestLevels(badges).filter((badge) => {
    const { text, title } = describe(badge.code);
    return isKept(badge, query) && [title, text].some((words) => words.toLowerCase().includes(wantedText));
  });
};
