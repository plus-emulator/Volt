import { isRightsHolder, isRoomOwner, type Player, type Room } from '@volt/world';
import { createSignal, Match, onSettled, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomEventControls } from '../room-event-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { FilteredWords } from './filtered-words.tsx';
import { ROOM_SETTINGS_RULES, RoomSettings } from './room-settings.tsx';
import { RoomSummary } from './room-summary.tsx';
import styles from './room-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface RoomPanelProps {
  readonly wantedPage: string | undefined;
  readonly events: RoomEventControls;
  readonly friends: FriendsControls;
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly player: Player;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly onOpenCamera: () => void;
  readonly onReport: () => void;
  readonly onEditFloor: () => void;
  readonly onClose: () => void;
}

export type RoomPage = 'summary' | 'settings' | 'words';

const TITLES: Readonly<Record<RoomPage, WindowTextKey>> = {
  summary: 'navigator.roomsettings.roominfo',
  settings: 'navigator.roomsettings',
  words: 'navigator.roomsettings.roomfilter',
};

const PAGE_RULES: Readonly<Record<RoomPage, WindowRules>> = {
  summary: { size: [236, 'auto'], place: 'center', margins: [36, 3, 3] },
  settings: ROOM_SETTINGS_RULES,
  words: { size: [250, 230], place: 'center', margins: [36, 3, 3] },
};

export const RoomPanel = (props: RoomPanelProps) => {
  const text = useWindowTexts();
  const rightsLevel = followSource(props.room, (room) => room.rightsLevel);
  const hasGroup = followSource(props.room, ({ policies }) => policies.group !== undefined);
  const [wantedPage, setWantedPage] = createSignal<RoomPage>(() =>
    props.wantedPage === 'settings' ? 'settings' : 'summary',
  );
  const page = (): RoomPage => {
    const room = { rightsLevel: rightsLevel() };
    const canOpen = wantedPage() === 'settings' ? isRoomOwner(room) : isRightsHolder(room);
    return canOpen ? wantedPage() : 'summary';
  };
  onSettled(() => props.navigation.describeRoom(props.room.visit.roomId));
  return (
    <div class={styles['place']} data-page={page()}>
      <Panel title={text(TITLES[page()])} rules={PAGE_RULES[page()]} onClose={props.onClose}>
        <Switch fallback={<RoomSummary {...props} rightsLevel={rightsLevel()} onChoosePage={setWantedPage} />}>
          <Match when={page() === 'settings'}>
            <RoomSettings
              navigation={props.navigation}
              controls={props.ownership}
              friendsInside={props.friends.friends}
              hasGroup={hasGroup()}
              roomId={props.room.visit.roomId}
            />
          </Match>
          <Match when={page() === 'words'}>
            <FilteredWords controls={props.ownership} />
          </Match>
        </Switch>
      </Panel>
    </div>
  );
};
