import { type Profile, RELATIONSHIPS } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';
import { readDay } from './read-day.ts';

const ONLINE = 1;

export const applyProfilePacket = createPanelApplier<Profile>({
  profileOpened: (profile, { badgeRank, presence, registeredOn, ...details }) =>
    profile.open({
      ...details,
      registeredOn: readDay(registeredOn),
      isOnline: presence === ONLINE,
      badgeRank: badgeRank < 0 ? undefined : badgeRank,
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
