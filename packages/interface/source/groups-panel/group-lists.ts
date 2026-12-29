import type { GroupListName } from '@volt/world';

interface GroupList {
  readonly title: string;
  readonly description: string;
}

export const GROUP_LISTS: Readonly<Record<GroupListName, GroupList>> = {
  popular: { title: 'Popular groups', description: 'The groups with the most members.' },
  newest: { title: 'New groups', description: 'Groups that players founded recently.' },
  joined: { title: 'My groups', description: 'Every group you are a member of.' },
  owned: { title: 'Groups I own', description: 'The groups you founded.' },
  administered: { title: 'Groups I manage', description: 'Groups in which you are an administrator.' },
  invitations: { title: 'Invitations', description: 'Groups that ask you to become a member.' },
};
