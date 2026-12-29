import type { OwnedBadge } from '@volt/protocol';
import { type Badge, BADGE_RARITIES, type Badges } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const readBadge = ({ code, ownerCount, rarity }: Omit<OwnedBadge, 'id'>): Badge => ({
  code,
  ownerCount,
  rarity: BADGE_RARITIES[rarity] ?? 'common',
});

const BADGES_PACKET_APPLIERS: PacketAppliers<Badges> = {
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
};

export const applyBadgesPacket = <Kind extends keyof PacketByKind>(
  badges: Badges,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => BADGES_PACKET_APPLIERS[kind]?.(badges, packet, performance.now());
