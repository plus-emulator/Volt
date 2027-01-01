import type { GroupAccess, GroupDetails, GroupRole } from '@volt/world';

export type MembershipOffer = 'join' | 'request' | 'closed' | 'pending' | 'leave' | 'delete';

const OFFERS_BY_ACCESS: Readonly<Record<GroupAccess, MembershipOffer>> = {
  open: 'join',
  request: 'request',
  closed: 'closed',
};

const OFFERS_BY_ROLE: Readonly<Partial<Record<GroupRole, MembershipOffer>>> = {
  requested: 'pending',
  member: 'leave',
  administrator: 'leave',
  owner: 'delete',
};

export const findMembershipOffer = ({
  access,
  role,
}: Pick<GroupDetails, 'access' | 'role'>): MembershipOffer | undefined =>
  role === 'none' ? OFFERS_BY_ACCESS[access] : OFFERS_BY_ROLE[role];
