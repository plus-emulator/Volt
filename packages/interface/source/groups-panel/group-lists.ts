import type { GroupListName } from '@volt/world';
import type { GroupWord } from '../group-words/group-words.ts';

interface GroupList {
  readonly number: number;
  readonly title: string;
  readonly description: string;
}

export const GROUP_LISTS: Readonly<Record<GroupListName, GroupList>> = {
  joined: { number: 0, title: 'My groups', description: 'Every group you are a member of.' },
  owned: { number: 1, title: 'Groups I own', description: 'The groups you founded.' },
  administered: { number: 2, title: 'Groups I manage', description: 'Groups in which you are an administrator.' },
  invitations: { number: 3, title: 'Invitations', description: 'Groups that ask you to become a member.' },
  popular: { number: 4, title: 'Popular groups', description: 'Groups that many players joined lately.' },
  newest: { number: 5, title: 'New groups', description: 'Groups that players founded recently.' },
};

export const readListWords = (word: GroupWord, list: GroupListName) => ({
  title: word(`groups.list.${GROUP_LISTS[list].number}`, GROUP_LISTS[list].title),
  summary: word(`groups.list.description.${GROUP_LISTS[list].number}`, GROUP_LISTS[list].description),
});
