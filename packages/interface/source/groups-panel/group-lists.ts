import type { GroupListName } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

interface GroupList {
  readonly number: number;
}

export const GROUP_LISTS = {
  joined: { number: 0 },
  owned: { number: 1 },
  administered: { number: 2 },
  invitations: { number: 3 },
  popular: { number: 4 },
  newest: { number: 5 },
} as const satisfies Readonly<Record<GroupListName, GroupList>>;

export const readListWords = (readText: TextReader, list: GroupListName) => ({
  title: readText(`groups.list.${GROUP_LISTS[list].number}`),
  summary: readText(`groups.list.description.${GROUP_LISTS[list].number}`),
});
