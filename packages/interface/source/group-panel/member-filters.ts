import type { GroupRole, MemberFilter } from '@volt/world';
import type { SelectOption } from '../select-field/select-field.tsx';
import { canManageMembers } from './find-member-task.ts';
import type { TextReader } from '../window-texts.tsx';

interface FilterRules {
  readonly role: GroupRole;
  readonly hasBlocking: boolean;
}

export const listMemberFilters = (
  { hasBlocking, role }: FilterRules,
  readText: TextReader,
): readonly SelectOption<MemberFilter>[] => {
  const everyone: readonly SelectOption<MemberFilter>[] = [
    { value: 'everyone', title: readText('group.members.search.all') },
    { value: 'administrators', title: readText('group.members.search.admins') },
  ];
  if (!canManageMembers(role)) return everyone;
  const blocked: readonly SelectOption<MemberFilter>[] = [
    { value: 'blocked', title: readText('group.members.search.blocked') },
  ];
  return [
    ...everyone,
    { value: 'requested', title: readText('group.members.search.pending') },
    ...(hasBlocking ? blocked : []),
    { value: 'invited', title: readText('group.members.search.invited') },
  ];
};
