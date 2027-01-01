import type { GroupAccess, GroupDetails, GroupRole } from '@volt/world';

export type MembershipStep = 'join' | 'request' | 'closed' | 'pending' | 'leave' | 'delete';

const STEPS_BY_ACCESS: Readonly<Record<GroupAccess, MembershipStep>> = {
  open: 'join',
  request: 'request',
  closed: 'closed',
};

const STEPS_BY_ROLE: Readonly<Partial<Record<GroupRole, MembershipStep>>> = {
  requested: 'pending',
  member: 'leave',
  administrator: 'leave',
  owner: 'delete',
};

export const findMembershipStep = ({
  access,
  role,
}: Pick<GroupDetails, 'access' | 'role'>): MembershipStep | undefined =>
  role === 'none' ? STEPS_BY_ACCESS[access] : STEPS_BY_ROLE[role];
