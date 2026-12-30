import type { Announcements, GroupNews, Groups, OpenGroup, Player } from '@volt/world';
import { GROUP_INVITATION_POLICIES } from './group-numbers.ts';
import { ANSWER_REFUSALS, INVITATION_REFUSALS } from './group-refusals.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readGroupDetails, readGroupManagement, readGroupPage, readMemberPage } from './read-group.ts';

export interface GroupsWorld {
  readonly announcements: Announcements;
  readonly groups: Groups;
  readonly openGroup: OpenGroup;
  readonly player: Player;
}

const SUCCEEDED = 0;
const ALREADY_INVITED = 12;
const CLUB_NEEDED_TO_JOIN = 4;
const CLUB_NEEDED_TO_MANAGE = 2;

const announce = ({ announcements }: GroupsWorld, news: GroupNews | undefined, name = ''): void =>
  announcements.add({ kind: 'group', news: news ?? 'unavailable', name });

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
  groupDeleted: ({ openGroup }, { groupId }) => {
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
  groupMembershipRequested: (world, { playerName }) => announce(world, 'membershipRequested', playerName),
  groupMemberRefused: ({ announcements }, { reason }) =>
    announcements.add({ kind: 'refused', action: 'membershipChange', reason }),
  groupJoinRefused: ({ announcements, openGroup }, { reason }) => {
    if (reason === CLUB_NEEDED_TO_JOIN) openGroup.needClub('join');
    else announcements.add({ kind: 'refused', action: 'groupJoining', reason });
  },
  groupEditRefused: ({ announcements, openGroup }, { reason }) => {
    if (reason === CLUB_NEEDED_TO_MANAGE) openGroup.needClub('manage');
    else announcements.add({ kind: 'refused', action: 'groupEditing', reason });
  },
  groupInvitationChanged: (world, { change: { invitationCount, newGroupName } }) => {
    world.groups.countInvitations(invitationCount);
    if (newGroupName !== undefined) announce(world, 'invited', newGroupName);
  },
  groupInvitationAnswered: (world, { answer: { invitationCount, result } }) => {
    if (invitationCount !== undefined) world.groups.countInvitations(invitationCount);
    if (result !== SUCCEEDED) announce(world, ANSWER_REFUSALS[result]);
  },
  groupInvitationSent: (world, { accountId, groupId, result }) => {
    const isWaiting = result === SUCCEEDED || result === ALREADY_INVITED;
    world.openGroup.followInvitation(groupId, accountId, isWaiting ? 'sent' : undefined);
    announce(world, result === SUCCEEDED ? 'invitationSent' : INVITATION_REFUSALS[result]);
  },
  groupInvitationPolicyShown: ({ groups }, { policy }) =>
    groups.chooseInvitationPolicy(GROUP_INVITATION_POLICIES[policy] ?? 'friends'),
});
