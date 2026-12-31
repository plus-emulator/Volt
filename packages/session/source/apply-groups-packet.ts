import type { Groups, OpenGroup, Player } from '@volt/world';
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
  readonly groups: Groups;
  readonly openGroup: OpenGroup;
  readonly player: Player;
}

const ALREADY_INVITED = 12;
const CLUB_NEEDED_TO_JOIN = 4;
const CLUB_NEEDED_TO_MANAGE = 2;

export const applyGroupsPacket = createPanelApplier<GroupsWorld>({
  groupDescribed: ({ groups, openGroup }, packet) => {
    groups.addBadges([[packet.id, packet.badge]]);
    const details = readGroupDetails(packet);
    groups.describe(details);
    if (packet.isOpening) openGroup.open(details);
    else openGroup.refresh(details);
  },
  groupManagementOpened: ({ openGroup }, packet) => openGroup.manage(readGroupManagement(packet)),
  groupMembersListed: ({ openGroup }, packet) => openGroup.listMembers(readMemberPage(packet)),
  memberFurnitureCounted: ({ openGroup }, { accountId, furnitureCount }) =>
    openGroup.askRemoval({ accountId, furnitureCount }),
  groupDeleted: ({ groups, openGroup }, { groupId }) => {
    if (groups.roomGroupId === groupId) groups.followRoomGroup(undefined);
    if (openGroup.details?.id === groupId) openGroup.close();
  },
  foundingOptionsListed: ({ groups }, options) => groups.prepareFounding(options),
  groupFounded: ({ groups, openGroup }, { groupId }) => {
    groups.stopFounding();
    openGroup.markFounded(groupId);
  },
  ownGroupsListed: ({ groups, player }, { groups: own }) =>
    groups.replaceOwn(own.map((group) => ({ ...group, isOwner: group.ownerId === player.details?.id }))),
  groupsListed: ({ groups }, { list }) => groups.showPage(readGroupPage(list)),
  groupMembershipRequested: (world, { playerName }) =>
    announceGroupNews(world, { kind: 'membershipRequested', playerName }),
  groupMemberRefused: ({ announcements }, { reason }) =>
    announcements.add({ kind: 'refused', action: 'membershipChange', reason }),
  groupJoinRefused: ({ announcements, groups, openGroup }, { reason }) => {
    groups.refuseJoining();
    openGroup.refuseJoining();
    if (reason === CLUB_NEEDED_TO_JOIN) openGroup.needClub('join');
    else announcements.add({ kind: 'refused', action: 'groupJoining', reason });
  },
  groupEditRefused: ({ announcements, groups, openGroup }, { reason }) => {
    groups.followFounding(undefined);
    if (reason === CLUB_NEEDED_TO_MANAGE) openGroup.needClub('manage');
    else announcements.add({ kind: 'refused', action: 'groupEditing', reason });
  },
  groupInvitationChanged: (world, { change }) => applyInvitationChange(world, change),
  groupInvitationAnswered: (world, { answer }) => applyInvitationAnswer(world, answer),
  groupInvitationSent: (world, { accountId, groupId, result }) => {
    const isWaiting = result === SUCCEEDED || result === ALREADY_INVITED;
    world.openGroup.followInvitation(groupId, accountId, isWaiting ? 'sent' : undefined);
    announceGroupNews(
      world,
      result === SUCCEEDED ? { kind: 'invitationSent' } : { kind: 'invitationRefused', reason: result },
    );
  },
  groupInvitationPolicyShown: applyInvitationPolicy,
});
