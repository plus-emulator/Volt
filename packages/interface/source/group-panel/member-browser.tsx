import type { MemberFilter } from '@volt/world';
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { listMemberFilters } from './member-filters.ts';
import styles from './member-browser.module.css';
import { MemberPager } from './member-pager.tsx';
import { MemberRow } from './member-row.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { GroupWord } from '../group-words/group-words.ts';

const LONGEST_NAME = 125;

interface MemberBrowserProps extends GroupPanelProps {
  readonly word: GroupWord;
  readonly onClose: () => void;
}

const MEMBERS_RULES: WindowRules = { size: [352, 431], margins: [33, 0, 3] };

export const MemberBrowser = (props: MemberBrowserProps) => {
  const groupId = createMemo(() => props.details.id);
  const filters = createMemo(() => listMemberFilters(props.details.role, props.word));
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
    <Panel
      title={props.word('group.members.title', '%groupName% Members', { groupName: props.details.name })}
      rules={MEMBERS_RULES}
      onClose={() => props.onClose()}
    >
      <div class={styles['members']}>
        <div class={styles['header']}>
          <GroupBadgeImage code={props.details.badge} />
          <TextField
            type="search"
            label={props.word('group.members.searchinfo', 'Search for user...')}
            longestText={LONGEST_NAME}
            onInput={setQuery}
          />
          <span class={styles['searching']}>
            <Show when={!shownPage()}>
              <ArtIcon name="group-searching" title="" />
            </Show>
          </span>
          <SelectField title="Show" isTitleHidden options={filters()} value={filter()} onChange={setFilter} />
        </div>
        <ul class={styles['rows']}>
          <For each={shownPage()?.members ?? []}>{(member) => <MemberRow member={member} {...props} />}</For>
        </ul>
        <Show when={shownPage()}>{(page) => <MemberPager page={page()} word={props.word} onTurn={search} />}</Show>
      </div>
    </Panel>
  );
};
