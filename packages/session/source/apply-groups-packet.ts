import type { Announcements, GroupNews, Groups, OpenGroup, Player } from '@volt/world';
import { GROUP_INVITATION_POLICIES } from './group-numbers.ts';
import {
  ANSWER_REFUSALS,
  EDIT_REFUSALS,
  INVITATION_REFUSALS,
  JOIN_REFUSALS,
  MEMBER_REFUSALS,
} from './group-refusals.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readBadgeKit, readGroupDetails, readGroupManagement, readGroupPage, readMemberPage } from './read-group.ts';

export interface GroupsWorld {
  readonly announcements: Announcements;
  readonly groups: Groups;
  readonly openGroup: OpenGroup;
  readonly player: Player;
}

const SUCCEEDED = 0;

const announce = ({ announcements }: GroupsWorld, news: GroupNews | undefined, name = ''): void =>
  announcements.add({ kind: 'group', news: news ?? 'unavailable', name });

const GROUPS_PACKET_APPLIERS: PacketAppliers<GroupsWorld> = {
  groupDescribed: ({ groups, openGroup }, packet) => {
    groups.addBadges([[packet.id, packet.badge]]);
    const details = readGroupDetails(packet);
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
  groupFounded: ({ groups }) => groups.stopFounding(),
  badgePartsListed: ({ groups }, packet) => groups.receiveBadgeKit(readBadgeKit(packet)),
  ownGroupsListed: ({ groups, player }, { groups: own }) =>
    groups.replaceOwn(own.map((group) => ({ ...group, isOwner: group.ownerId === player.details?.id }))),
  groupsListed: ({ groups }, { list }) => groups.showPage(readGroupPage(list)),
  groupMembershipRequested: (world, { playerName }) => announce(world, 'membershipRequested', playerName),
  groupMemberRefused: (world, { reason }) => announce(world, MEMBER_REFUSALS[reason]),
  groupJoinRefused: (world, { reason }) => announce(world, JOIN_REFUSALS[reason]),
  groupEditRefused: (world, { reason }) => announce(world, EDIT_REFUSALS[reason]),
  groupBadgesListed: ({ groups }, { badges }) => groups.addBadges(badges.map(({ badge, groupId }) => [groupId, badge])),
  groupInvitationsCounted: ({ groups }, { invitationCount }) => groups.countInvitations(invitationCount),
  groupInvitationChanged: (world, { change: { invitationCount, newGroupName } }) => {
    world.groups.countInvitations(invitationCount);
    if (newGroupName !== undefined) announce(world, 'invited', newGroupName);
  },
  groupInvitationAnswered: (world, { answer: { invitationCount, result } }) => {
    if (invitationCount !== undefined) world.groups.countInvitations(invitationCount);
    if (result !== SUCCEEDED) announce(world, ANSWER_REFUSALS[result]);
  },
  groupInvitationSent: (world, { result }) =>
    announce(world, result === SUCCEEDED ? 'invitationSent' : INVITATION_REFUSALS[result]),
  groupInvitationPolicyShown: ({ groups }, { policy }) =>
    groups.chooseInvitationPolicy(GROUP_INVITATION_POLICIES[policy] ?? 'friends'),
};

export const applyGroupsPacket = <Kind extends keyof PacketByKind>(
  world: GroupsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => GROUPS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
