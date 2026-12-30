import type { GroupRole, MemberFilter } from '@volt/world';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { GroupWord } from '../group-words/group-words.ts';

export const listMemberFilters = (role: GroupRole, word: GroupWord): readonly SelectOption<MemberFilter>[] => {
  const everyone: readonly SelectOption<MemberFilter>[] = [
    { value: 'everyone', title: word('group.members.search.all', 'Show all members') },
    { value: 'administrators', title: word('group.members.search.admins', 'Show only admins') },
  ];
  if (role !== 'owner' && role !== 'administrator') return everyone;
  return [
    ...everyone,
    { value: 'requested', title: word('group.members.search.pending', 'Show membership requests') },
    { value: 'invited', title: 'Show invited players' },
  ];
};
