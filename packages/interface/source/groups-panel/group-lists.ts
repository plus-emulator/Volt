import type { SelectOption } from '../select-field/select-field.tsx';
import type { GroupListName, GroupOrder } from '@volt/world';

interface GroupList {
  readonly hasOrder: boolean;
  readonly title: string;
  readonly description: string;
}

export const GROUP_LISTS: Readonly<Record<GroupListName, GroupList>> = {
  popular: { hasOrder: false, title: 'Popular groups', description: 'Groups that many players joined lately.' },
  newest: { hasOrder: false, title: 'New groups', description: 'Groups that players founded recently.' },
  joined: { hasOrder: true, title: 'My groups', description: 'Every group you are a member of.' },
  owned: { hasOrder: true, title: 'Groups I own', description: 'The groups you founded.' },
  administered: { hasOrder: true, title: 'Groups I manage', description: 'Groups in which you are an administrator.' },
  invitations: { hasOrder: false, title: 'Invitations', description: 'Groups that ask you to become a member.' },
};

export const GROUP_ORDER_OPTIONS: readonly SelectOption<GroupOrder>[] = [
  { value: 'name', title: 'Name, A to Z' },
  { value: 'nameReversed', title: 'Name, Z to A' },
  { value: 'joinedFirst', title: 'Joined first' },
  { value: 'joinedLast', title: 'Joined last' },
  { value: 'mostMembers', title: 'Most members' },
  { value: 'fewestMembers', title: 'Fewest members' },
];
