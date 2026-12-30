import type { GroupRole } from '@volt/world';

export type MemberTask = 'accept' | 'promote' | 'demote';

export const canManageMembers = (ownRole: GroupRole): boolean => ownRole === 'owner' || ownRole === 'administrator';

export const canDismissMember = (ownRole: GroupRole, role: GroupRole): boolean =>
  role !== 'owner' && (ownRole === 'owner' || (ownRole === 'administrator' && role !== 'administrator'));

export const findMemberTask = (ownRole: GroupRole, role: GroupRole): MemberTask | undefined => {
  if (role === 'requested') return canManageMembers(ownRole) ? 'accept' : undefined;
  if (ownRole !== 'owner') return undefined;
  if (role === 'administrator') return 'demote';
  return role === 'member' ? 'promote' : undefined;
};
