import type { MemberFilter } from '@volt/world';
import { createEffect, createMemo, createSignal, untrack } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import { createSearching } from '../searching-icon/create-searching.ts';
import type { GroupPanelProps } from './group-panel-props.ts';
import { listMemberFilters } from './member-filters.ts';
import type { TextReader } from '../window-texts.tsx';

export const createMemberSearch = (props: GroupPanelProps, word: TextReader) => {
  const groupId = createMemo(() => props.details.id);
  const filters = createMemo(() => listMemberFilters(props.details.role, word));
  const wantedMembers = followSource(props.controls.openGroup, (openGroup) => openGroup.wantedMembers);
  const [filter, setFilter] = createSignal<MemberFilter>((previous) => {
    const wanted = wantedMembers()?.filter;
    return untrack(
      () =>
        filters().find(({ value }) => value === wanted)?.value ??
        previous ??
        (props.details.requestCount > 0 ? 'requested' : 'everyone'),
    );
  });
  const [query, setQuery] = createSignal('');
  const memberPage = followSource(props.controls.openGroup, (openGroup) => openGroup.memberPage);
  const memberSearch = followSource(props.controls.openGroup, (openGroup) => openGroup.memberSearch);
  const { isSearching, start } = createSearching(memberPage);
  const describeSearch = (pageNumber: number) => ({
    groupId: groupId(),
    filter: filter(),
    query: query(),
    pageNumber,
  });
  const turn = (pageNumber: number): void => props.controls.members.search(describeSearch(pageNumber));

  createEffect(() => ({ wanted: describeSearch(0), sent: memberSearch() }), start);
  followSearch(() => describeSearch(0), props.controls.members.search);
  return { filters, filter, setFilter, setQuery, memberPage, isSearching, turn };
};
