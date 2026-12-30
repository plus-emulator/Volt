import type { GroupListName, GroupSearch } from '@volt/world';
import { createSignal, onCleanup, Show } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { followGroupWords } from '../group-words/group-words.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { GroupListHeader } from './group-list-header.tsx';
import { readListWords } from './group-lists.ts';
import { GroupNavigation } from './group-navigation.tsx';
import { GroupResults } from './group-results.tsx';
import styles from './groups-panel.module.css';
import { InvitationSettings } from './invitation-settings.tsx';

interface GroupsPanelProps {
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onClose: () => void;
}

const GROUPS_RULES: WindowRules = { size: [706, 636], place: 'center', margins: [33, 0, 3] };

export const GroupsPanel = (props: GroupsPanelProps) => {
  loadPanelArt('groups', 'people');
  const { commands, groups } = props.controls;
  const word = followGroupWords(props.controls);
  const [list, setList] = createSignal<GroupListName>(groups.invitationCount > 0 ? 'invitations' : 'joined');
  const [query, setQuery] = createSignal('');
  const [isSetting, setIsSetting] = createSignal(false);
  const page = followSource(groups, (source) => source.page);
  const shownPage = () => (page()?.list === list() ? page() : undefined);
  const listWords = () => readListWords(word, list());
  const describeSearch = (pageNumber: number): GroupSearch => ({
    list: list(),
    query: query(),
    order: 'name',
    pageNumber,
  });

  followSearch(() => describeSearch(0), commands.search);
  onCleanup(groups.closePage);

  return (
    <>
      <Panel title={word('groups.title', 'Groups')} rules={GROUPS_RULES} onClose={props.onClose}>
        <div class={styles['groups']}>
          <GroupListHeader
            title={listWords().title}
            summary={listWords().summary}
            settingsTitle={word('groups.settings.title', 'Group invitation settings')}
            onOpenSettings={() => setIsSetting(true)}
          />
          <GroupNavigation chosen={list()} controls={props.controls} word={word} onChoose={setList} />
          <GroupResults
            page={shownPage()}
            controls={props.controls}
            word={word}
            onSearch={setQuery}
            onEnterRoom={props.onEnterRoom}
            onTurn={(pageNumber) => commands.search(describeSearch(pageNumber))}
          />
        </div>
      </Panel>
      <Show when={isSetting()}>
        <InvitationSettings controls={props.controls} word={word} onClose={() => setIsSetting(false)} />
      </Show>
    </>
  );
};
