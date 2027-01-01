import type { GroupMembers, Groups, Player } from '@volt/world';
import {
  announceGroupNews,
  applyInvitationAnswer,
  applyInvitationChange,
  applyInvitationPolicy,
  type InvitationsWorld,
} from './apply-group-invitation.ts';
import { SUCCEEDED } from './group-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readGroupDetails, readGroupManagement, readGroupPage, readMemberPage } from './read-group.ts';

export interface GroupsWorld extends InvitationsWorld {
  readonly groupMembers: GroupMembers;
  readonly groups: Groups;
  readonly player: Player;
}

const ALREADY_INVITED = 12;
const CLUB_NEEDED_TO_JOIN = 4;
const CLUB_NEEDED_TO_MANAGE = 2;

export const applyGroupsPacket = createPanelApplier<GroupsWorld>({
  groupDescribed: ({ groups }, packet) => {
    groups.addBadges([[packet.id, packet.badge]]);
    groups.describe(readGroupDetails(packet));
  },
  groupManagementOpened: ({ groups }, packet) => groups.manage(readGroupManagement(packet)),
  groupMembersListed: ({ groupMembers }, packet) => groupMembers.list(readMemberPage(packet)),
  groupDeleted: ({ groups }, { groupId }) => groups.forget(groupId),
  foundingOptionsListed: ({ groups }, options) => groups.offerFounding(options),
  groupFounded: ({ groups }, { groupId }) => groups.finishFounding(groupId),
  ownGroupsListed: ({ groups, player }, { groups: own }) =>
    groups.replaceOwn(own.map((group) => ({ ...group, isOwner: group.ownerId === player.details?.id }))),
  groupsListed: ({ groups }, { list }) => groups.showPage(readGroupPage(list)),
  groupMembershipRequested: (world, { playerName }) =>
    announceGroupNews(world, { kind: 'membershipRequested', playerName }),
  groupMemberRefused: ({ announcements }, { reason }) =>
    announcements.add({ kind: 'refused', action: 'membershipChange', reason }),
  groupJoinRefused: ({ announcements, groups }, { reason }) => {
    if (reason === CLUB_NEEDED_TO_JOIN) groups.needClub('join');
    else announcements.add({ kind: 'refused', action: 'groupJoining', reason });
  },
  groupEditRefused: ({ announcements, groups }, { reason }) => {
    groups.refuseFounding();
    if (reason === CLUB_NEEDED_TO_MANAGE) groups.needClub('manage');
    else announcements.add({ kind: 'refused', action: 'groupEditing', reason });
  },
  groupInvitationChanged: (world, { change }) => applyInvitationChange(world, change),
  groupInvitationAnswered: (world, { answer }) => applyInvitationAnswer(world, answer),
  groupInvitationSent: (world, { accountId, groupId, result }) => {
    const isWaiting = result === SUCCEEDED || result === ALREADY_INVITED;
    world.groupMembers.followInvitation(groupId, accountId, isWaiting ? 'sent' : undefined);
    announceGroupNews(
      world,
      result === SUCCEEDED ? { kind: 'invitationSent' } : { kind: 'invitationRefused', reason: result },
    );
  },
  groupInvitationPolicyShown: applyInvitationPolicy,
});
