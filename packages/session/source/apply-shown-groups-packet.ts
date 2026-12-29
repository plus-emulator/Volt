import type { Groups } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { readBadgeKit } from './read-badge-kit.ts';

export const applyShownGroupsPacket = createApplier<Groups>({
  badgePartsListed: (groups, packet) => groups.receiveBadgeKit(readBadgeKit(packet)),
  groupBadgesListed: (groups, { badges }) => groups.addBadges(badges.map(({ badge, groupId }) => [groupId, badge])),
  groupInvitationsCounted: (groups, { invitationCount }) => groups.countInvitations(invitationCount),
});
