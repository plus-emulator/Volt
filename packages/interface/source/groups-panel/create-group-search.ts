import type { GroupListName, GroupSearch } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

export const createGroupSearch = ({ commands, groups }: GroupControls) => {
  const [list, setList] = createSignal<GroupListName>(groups.invitationCount > 0 ? 'invitations' : 'popular');
  const [query, setQuery] = createSignal('');
  const page = followSource(groups, (source) => source.page);
  const describeSearch = (pageNumber: number): GroupSearch => ({
    list: list(),
    query: query(),
    order: 'name',
    pageNumber,
  });
  followSearch(() => describeSearch(0), commands.search);
  return {
    list,
    page: () => (page()?.list === list() ? page() : undefined),
    search: setQuery,
    chooseList: (chosen: GroupListName): void => {
      if (chosen === list()) return;
      setQuery('');
      setList(chosen);
    },
    turn: (pageNumber: number): void => commands.search(describeSearch(pageNumber)),
  };
};
