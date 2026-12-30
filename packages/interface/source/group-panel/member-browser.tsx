import type { MemberFilter } from '@volt/world';
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { MemberRow } from './member-row.tsx';

const LONGEST_NAME = 125;

const PUBLIC_FILTERS: readonly SelectOption<MemberFilter>[] = [
  { value: 'everyone', title: 'All members' },
  { value: 'administrators', title: 'Administrators' },
];
const ADMINISTRATOR_FILTERS: readonly SelectOption<MemberFilter>[] = [
  ...PUBLIC_FILTERS,
  { value: 'requested', title: 'Membership requests' },
  { value: 'invited', title: 'Invited players' },
];

export const MemberBrowser = (props: GroupPanelProps) => {
  const groupId = createMemo(() => props.details.id);
  const canManage = () => props.details.role === 'owner' || props.details.role === 'administrator';
  const filters = () => (canManage() ? ADMINISTRATOR_FILTERS : PUBLIC_FILTERS);
  const wantedMembers = followSource(props.controls.openGroup, (openGroup) => openGroup.wantedMembers);
  const shownWanted = () => filters().find(({ value }) => value === wantedMembers()?.filter)?.value;
  const [filter, setFilter] = createSignal<MemberFilter>(
    (previous) => shownWanted() ?? previous ?? (props.details.requestCount > 0 ? 'requested' : 'everyone'),
  );
  const [query, setQuery] = createSignal('');
  const memberPage = followSource(props.controls.openGroup, (openGroup) => openGroup.memberPage);
  const shownPage = () => (memberPage()?.filter === filter() ? memberPage() : undefined);
  const search = (pageNumber: number): void =>
    props.controls.members.search({ groupId: groupId(), filter: filter(), query: query(), pageNumber });

  followSearch(
    () => ({ groupId: groupId(), filter: filter(), query: query(), pageNumber: 0 }),
    props.controls.members.search,
  );
  onCleanup(props.controls.openGroup.forgetRemoval);

  return (
    <>
      <div class={styles['search']}>
        <SelectField title="Show" options={filters()} value={filter()} onChange={setFilter} />
        <TextField type="search" label="Search members" longestText={LONGEST_NAME} onInput={setQuery} />
      </div>
      <Show when={shownPage()} fallback={<p class={styles['text']}>Loading members…</p>}>
        {(page) => (
          <>
            <ul class={styles['rows']}>
              <For each={page().members} fallback={<li>Nobody found.</li>}>
                {(member) => <MemberRow member={member} {...props} />}
              </For>
            </ul>
            <PageTurner pageNumber={page().pageNumber} pageCount={page().pageCount} onTurn={search} />
          </>
        )}
      </Show>
    </>
  );
};
