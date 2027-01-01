import type {
  GroupDescribedPacket,
  GroupList,
  GroupManagementOpenedPacket,
  GroupMembersListedPacket,
} from '@volt/protocol';
import type { GroupDetails, GroupManagement, GroupPage, GroupRole, MemberPage } from '@volt/world';
import {
  GROUP_ACCESS_BY_NUMBER,
  GROUP_LISTS,
  LISTED_ROLES,
  MEMBER_FILTERS,
  MEMBER_ROLES,
  MEMBERS_DECORATE,
  SUCCEEDED,
} from './group-numbers.ts';
import { readDay } from './read-day.ts';

const ROLES_BY_MEMBERSHIP: readonly GroupRole[] = ['none', 'member', 'requested'];

const readOwnRole = ({ isAdministrator, isOwner, membership }: GroupDescribedPacket): GroupRole => {
  if (isOwner) return 'owner';
  return isAdministrator ? 'administrator' : (ROLES_BY_MEMBERSHIP[membership] ?? 'none');
};

export const readGroupDetails = (packet: GroupDescribedPacket): GroupDetails => {
  const role = readOwnRole(packet);
  return {
    id: packet.id,
    name: packet.name,
    description: packet.description,
    badge: packet.badge,
    role,
    access: GROUP_ACCESS_BY_NUMBER[packet.access] ?? 'closed',
    roomId: packet.roomId,
    roomName: packet.roomName,
    ownerName: packet.ownerName,
    foundedOn: readDay(packet.foundedOn),
    memberCount: packet.memberCount,
    capacity: packet.capacity,
    requestCount: packet.requestCount,
    isFavourite: packet.isFavourite,
    canMembersDecorate: packet.canMembersDecorate,
    canInvite: role === 'owner' || (role === 'administrator' && !packet.isInvitingOwnerOnly),
    hasForum: packet.hasForum,
  };
};

export const readGroupManagement = (packet: GroupManagementOpenedPacket): GroupManagement => ({
  groupId: packet.groupId,
  name: packet.name,
  description: packet.description,
  badgePieces: packet.badgePieces,
  firstColorId: packet.firstColorId,
  secondColorId: packet.secondColorId,
  access: GROUP_ACCESS_BY_NUMBER[packet.access] ?? 'closed',
  canMembersDecorate: packet.decorators === MEMBERS_DECORATE,
  canAdministratorsInvite: packet.canAdministratorsInvite,
});

export const readMemberPage = (packet: GroupMembersListedPacket): MemberPage => ({
  groupId: packet.groupId,
  filter: MEMBER_FILTERS[packet.filter] ?? 'everyone',
  query: packet.query,
  pageNumber: packet.pageNumber,
  matchCount: packet.memberCount,
  pageCount: Math.ceil(packet.memberCount / packet.pageSize),
  members: packet.members.map((member) => ({ ...member, role: MEMBER_ROLES[member.role] ?? 'none' })),
});

export const readGroupPage = ({
  groupCount,
  groups,
  listNumber,
  pageNumber,
  pageSize,
  query,
  result,
}: GroupList): GroupPage => ({
  list: GROUP_LISTS[listNumber] ?? 'joined',
  query,
  pageNumber,
  groupCount,
  pageCount: Math.ceil(groupCount / pageSize),
  refusal: result === SUCCEEDED ? undefined : result,
  groups: groups.map((group) => ({ ...group, role: LISTED_ROLES[group.role] ?? 'none' })),
});
