import { createSignal, onCleanup, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { createGroupSearch } from './create-group-search.ts';
import { GroupListHeader } from './group-list-header.tsx';
import { readListWords } from './group-lists.ts';
import { FoundingButton, type FoundingControls } from './founding-button.tsx';
import { GroupNavigation } from './group-navigation.tsx';
import { GroupResults } from './group-results.tsx';
import styles from './groups-panel.module.css';
import { InvitationSettings } from './invitation-settings.tsx';

interface GroupsPanelProps extends FoundingControls {
  readonly onEnterRoom: (roomId: number) => void;
  readonly onClose: () => void;
}

const GROUPS_RULES: WindowRules = { size: [706, 636], place: 'center', margins: [33, 0, 3] };

export const GroupsPanel = (props: GroupsPanelProps) => {
  loadPanelArt('groups', 'people');
  const { groups } = props.controls;
  const word = useWindowTexts();
  const groupSearch = createGroupSearch(props.controls);
  const [isSetting, setIsSetting] = createSignal(false);
  const listWords = () => readListWords(word, groupSearch.list());

  onCleanup(groups.closePage);

  return (
    <>
      <Panel title={word('groups.title')} rules={GROUPS_RULES} onClose={props.onClose}>
        <div class={styles['groups']}>
          <GroupListHeader
            title={listWords().title}
            summary={listWords().summary}
            settingsTitle={word('groups.settings.title')}
            onOpenSettings={() => setIsSetting(true)}
          />
          <GroupNavigation
            chosen={groupSearch.list()}
            controls={props.controls}
            word={word}
            onChoose={groupSearch.chooseList}
          >
            <FoundingButton {...props} word={word} />
          </GroupNavigation>
          <GroupResults
            list={groupSearch.list()}
            page={groupSearch.page()}
            isLoading={groupSearch.isLoading()}
            controls={props.controls}
            word={word}
            onSearch={groupSearch.search}
            onEnterRoom={props.onEnterRoom}
            onTurn={groupSearch.turn}
          />
        </div>
      </Panel>
      <Show when={isSetting()}>
        <InvitationSettings controls={props.controls} word={word} onClose={() => setIsSetting(false)} />
      </Show>
    </>
  );
};
