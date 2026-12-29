import { BADGE_RARITIES, type Profile, RELATIONSHIPS } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const ONLINE = 1;

const UNKNOWN_DATE = '01/01/1970';

const readDate = (text: string): Date | undefined => {
  if (text === UNKNOWN_DATE) return undefined;
  const [day = 1, month = 1, year] = text.split('/').map(Number);
  return new Date(Number(year), month - 1, day);
};

export const applyProfilePacket = createPanelApplier<Profile>({
  profileOpened: (profile, { badgeRank, presence, rarityCounts, registeredOn, ...details }) =>
    profile.open({
      ...details,
      registeredOn: readDate(registeredOn),
      isOnline: presence === ONLINE,
      badgeRank: badgeRank < 0 ? undefined : badgeRank,
      rarityCounts: rarityCounts.map(({ badgeCount, rarity }) => ({
        badgeCount,
        rarity: BADGE_RARITIES[rarity] ?? 'common',
      })),
    }),
  relationshipsListed: (profile, { accountId, relationships }) =>
    profile.listRelationships(
      accountId,
      relationships.map((summary) => ({
        ...summary,
        relationship: RELATIONSHIPS[summary.relationship] ?? 'none',
      })),
    ),
});
