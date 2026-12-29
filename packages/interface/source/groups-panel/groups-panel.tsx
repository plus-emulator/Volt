import type { GroupListName } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { GroupResults } from './group-results.tsx';
import styles from './groups-panel.module.css';

interface GroupsPanelProps {
  readonly controls: GroupControls;
  readonly onClose: () => void;
}

const LIST_OPTIONS: readonly SelectOption<GroupListName>[] = [
  { value: 'joined', title: 'My groups' },
  { value: 'owned', title: 'Groups I own' },
  { value: 'administered', title: 'Groups I manage' },
  { value: 'invitations', title: 'Invitations' },
  { value: 'popular', title: 'Popular groups' },
  { value: 'newest', title: 'New groups' },
];

export const GroupsPanel = (props: GroupsPanelProps) => {
  const { commands, forums, groups } = props.controls;
  const [list, setList] = createSignal<GroupListName>(groups.invitationCount > 0 ? 'invitations' : 'joined');
  const [query, setQuery] = createSignal('');
  const page = followSource(groups, (source) => source.page);
  const unreadForumCount = followSource(forums.forums, (source) => source.unreadCount);
  const shownPage = () => (page()?.list === list() ? page() : undefined);

  followSearch(() => ({ list: list(), query: query(), pageNumber: 0 }), commands.search);
  onCleanup(groups.closePage);

  return (
    <Panel title="Groups" onClose={props.onClose}>
      <div class={styles['groups']}>
        <div class={styles['search']}>
          <SelectField title="Show" options={LIST_OPTIONS} value={list()} onChange={setList} />
          <TextField type="search" label="Name of a group" onInput={setQuery} />
        </div>
        <Show when={shownPage()} fallback={<p>Loading groups…</p>}>
          {(shown) => <GroupResults page={shown()} controls={props.controls} />}
        </Show>
        <div class={styles['buttons']}>
          <PushButton onPress={commands.prepareFounding}>Found a group</PushButton>
          <PushButton onPress={forums.commands.browse}>
            Forums
            <CountBadge count={unreadForumCount()} label="unread forums" />
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
