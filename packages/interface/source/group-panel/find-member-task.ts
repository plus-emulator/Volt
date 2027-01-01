import type { GroupRole } from '@volt/world';

export type MemberTask = 'accept' | 'promote' | 'demote' | 'unblock';

export const canManageMembers = (ownRole: GroupRole): boolean => ownRole === 'owner' || ownRole === 'administrator';

export const canDismissMember = (ownRole: GroupRole, role: GroupRole): boolean =>
  role !== 'owner' &&
  role !== 'blocked' &&
  (ownRole === 'owner' || (ownRole === 'administrator' && role !== 'administrator'));

export const canBlockMember = (ownRole: GroupRole, role: GroupRole): boolean =>
  (role === 'member' || role === 'administrator') && canDismissMember(ownRole, role);

export const findMemberTask = (ownRole: GroupRole, role: GroupRole): MemberTask | undefined => {
  if (role === 'requested') return canManageMembers(ownRole) ? 'accept' : undefined;
  if (role === 'blocked') return canManageMembers(ownRole) ? 'unblock' : undefined;
  if (ownRole !== 'owner') return undefined;
  if (role === 'administrator') return 'demote';
  return role === 'member' ? 'promote' : undefined;
};
