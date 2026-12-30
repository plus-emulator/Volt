import type { MemberFilter } from '@volt/world';
import { createMemo, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { listMemberFilters } from './member-filters.ts';
import styles from './member-browser.module.css';
import { MemberFinder } from './member-finder.tsx';
import { MemberPager } from './member-pager.tsx';
import { MemberRow } from './member-row.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { TextReader } from '../window-texts.tsx';

interface MemberBrowserProps extends GroupPanelProps {
  readonly word: TextReader;
  readonly onClose: () => void;
}

const MEMBERS_RULES: WindowRules = { size: [352, 431], place: 'center', margins: [33, 0, 3] };

export const MemberBrowser = (props: MemberBrowserProps) => {
  const groupId = createMemo(() => props.details.id);
  const filters = createMemo(() => listMemberFilters(props.details.role, props.word));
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
  const shownPage = () => (memberPage()?.filter === filter() ? memberPage() : undefined);
  const search = (pageNumber: number): void =>
    props.controls.members.search({ groupId: groupId(), filter: filter(), query: query(), pageNumber });

  followSearch(
    () => ({ groupId: groupId(), filter: filter(), query: query(), pageNumber: 0 }),
    props.controls.members.search,
  );
  onCleanup(props.controls.openGroup.forgetRemoval);

  return (
    <Panel
      title={props.word('group.members.title', { groupName: props.details.name })}
      rules={MEMBERS_RULES}
      onClose={() => props.onClose()}
    >
      <div class={styles['members']}>
        <MemberFinder
          badge={props.details.badge}
          word={props.word}
          filters={filters()}
          filter={filter()}
          isSearching={!shownPage()}
          onFilter={setFilter}
          onType={setQuery}
        />
        <ul class={styles['rows']}>
          <For each={shownPage()?.members ?? []}>{(member) => <MemberRow member={member} {...props} />}</For>
        </ul>
        <Show when={shownPage()}>{(page) => <MemberPager page={page()} word={props.word} onTurn={search} />}</Show>
      </div>
    </Panel>
  );
};
