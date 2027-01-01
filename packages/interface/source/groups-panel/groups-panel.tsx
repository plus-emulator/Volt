import { createSignal, onCleanup, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { createGroupSearch } from './create-group-search.ts';
import { GroupListHeader } from './group-list-header.tsx';
import { readListWords } from './group-lists.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { FoundingButton } from './founding-button.tsx';
import { GroupNavigation } from './group-navigation.tsx';
import { GroupResults } from './group-results.tsx';
import styles from './groups-panel.module.css';
import { InvitationSettings } from './invitation-settings.tsx';

interface GroupsPanelProps {
  readonly controls: Pick<HotelControls, 'announcements' | 'groups' | 'links' | 'navigator' | 'player'>;
  readonly onClose: () => void;
}

const GROUPS_RULES: WindowRules = { size: [706, 636], place: 'center', margins: [33, 0, 3] };

export const GroupsPanel = (props: GroupsPanelProps) => {
  loadPanelArt('groups', 'people');
  const readText = useWindowTexts();
  const { groups } = props.controls;
  const groupSearch = createGroupSearch(groups);
  const [isSetting, setIsSetting] = createSignal(false);
  const listWords = () => readListWords(readText, groupSearch.list());

  onCleanup(groups.commands.stopSearching);

  return (
    <>
      <Panel title={readText('groups.title')} rules={GROUPS_RULES} onClose={props.onClose}>
        <div class={styles['groups']}>
          <GroupListHeader
            title={listWords().title}
            summary={listWords().summary}
            settingsTitle={readText('groups.settings.title')}
            onOpenSettings={() => setIsSetting(true)}
          />
          <GroupNavigation chosen={groupSearch.list()} controls={groups} onChoose={groupSearch.chooseList}>
            <FoundingButton controls={props.controls} />
          </GroupNavigation>
          <GroupResults
            list={groupSearch.list()}
            page={groupSearch.page()}
            isLoading={groupSearch.isLoading()}
            controls={groups}
            onSearch={groupSearch.search}
            onEnterRoom={props.controls.navigator.enterRoom}
            onTurn={groupSearch.turn}
          />
        </div>
      </Panel>
      <Show when={isSetting()}>
        <InvitationSettings controls={groups} onClose={() => setIsSetting(false)} />
      </Show>
    </>
  );
};
