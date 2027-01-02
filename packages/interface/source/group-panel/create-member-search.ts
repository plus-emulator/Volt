import type { MemberFilter } from '@volt/world';
import { createEffect, createMemo, createSignal, untrack } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import { createSearching } from '../searching-icon/create-searching.ts';
import type { OpenGroupProps } from './group-panel-props.ts';
import { listMemberFilters } from './member-filters.ts';
import type { TextReader } from '../window-texts.tsx';

export const createMemberSearch = (props: OpenGroupProps, readText: TextReader) => {
  const { hasBlocking } = props.controls.groups;
  const groupId = createMemo(() => props.details.id);
  const filters = createMemo(() => listMemberFilters({ role: props.details.role, hasBlocking }, readText));
  const [filter, setFilter] = createSignal<MemberFilter>((previous) => {
    const wanted = props.controls.groups.windows.wanted();
    if (wanted?.part !== 'members' || wanted.groupId !== groupId()) return previous ?? 'everyone';
    return untrack(() => filters().find(({ value }) => value === wanted.filter)?.value ?? 'everyone');
  });
  const [query, setQuery] = createSignal('');
  const memberPage = followSource(props.controls.groups.groupMembers, ({ page }) =>
    page?.groupId === groupId() ? page : undefined,
  );
  const { isSearching, start } = createSearching(memberPage);
  const describeSearch = (pageNumber: number) => ({
    groupId: groupId(),
    filter: filter(),
    query: query(),
    pageNumber,
  });
  const turn = (pageNumber: number): void => {
    start();
    props.controls.groups.members.search(describeSearch(pageNumber));
  };

  createEffect(() => describeSearch(0), start);
  followSearch(() => describeSearch(0), props.controls.groups.members.search);
  return { filters, filter, setFilter, setQuery, memberPage, isSearching, turn };
};
