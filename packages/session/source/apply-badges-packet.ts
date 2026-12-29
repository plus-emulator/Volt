import type { OwnedBadge } from '@volt/protocol';
import { type Badge, BADGE_RARITIES, type Badges } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const readBadge = ({ code, ownerCount, rarity }: Omit<OwnedBadge, 'id'>): Badge => ({
  code,
  ownerCount,
  rarity: BADGE_RARITIES[rarity] ?? 'common',
});

export const applyBadgesPacket = createApplier<Badges>({
  badgesListed: (badges, packet) => badges.replaceOwned(packet.badges.map(readBadge)),
  wornBadgesListed: (badges, { accountId, badges: worn }) =>
    badges.replaceWorn(accountId, new Map(worn.map((badge) => [badge.slot, readBadge(badge)]))),
  badgeRequirementsListed: (badges, { requirements }) =>
    badges.replaceRequirements(
      new Map(
        requirements.flatMap(({ levels, name }) =>
          levels.map(({ level, requirement }) => [`ACH_${name}${level}`, requirement] as const),
        ),
      ),
    ),
});
