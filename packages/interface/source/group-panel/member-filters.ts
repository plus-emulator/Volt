import type { GroupRole, MemberFilter } from '@volt/world';
import type { SelectOption } from '../select-field/select-field.tsx';
import { canManageMembers } from './find-member-task.ts';
import type { TextReader } from '../window-texts.tsx';

export const listMemberFilters = (role: GroupRole, word: TextReader): readonly SelectOption<MemberFilter>[] => {
  const everyone: readonly SelectOption<MemberFilter>[] = [
    { value: 'everyone', title: word('group.members.search.all') },
    { value: 'administrators', title: word('group.members.search.admins') },
  ];
  if (!canManageMembers(role)) return everyone;
  return [
    ...everyone,
    { value: 'requested', title: word('group.members.search.pending') },
    { value: 'invited', title: word('group.members.search.invited') },
  ];
};
