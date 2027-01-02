import { isRoomOwner } from '@volt/world';
import { createSignal, Match, onSettled, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { FilteredWords } from './filtered-words.tsx';
import { RoomSettingsWindow } from './room-settings-window.tsx';
import { RoomSummary } from './room-summary.tsx';
import styles from './room-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

export interface RoomPanelProps {
  readonly wantedPage: string | undefined;
  readonly controls: Pick<
    HotelControls,
    | 'friends'
    | 'groups'
    | 'locateImage'
    | 'navigator'
    | 'openHelpPage'
    | 'ownership'
    | 'player'
    | 'profile'
    | 'reputation'
    | 'room'
  >;
  readonly onOpenCamera: () => void;
  readonly onReport: () => void;
  readonly onEditFloor: () => void;
  readonly onOpenRaidProtection: () => void;
  readonly onClose: () => void;
}

export type RoomPage = 'summary' | 'settings' | 'words';

type FramedPage = Exclude<RoomPage, 'settings'>;

const TITLES: Readonly<Record<FramedPage, WindowTextKey>> = {
  summary: 'navigator.roomsettings.roominfo',
  words: 'navigator.roomsettings.roomfilter',
};

const PAGE_RULES: Readonly<Record<FramedPage, WindowRules>> = {
  summary: { size: [236, 'auto'], place: 'center', margins: [36, 3, 3] },
  words: { size: [250, 230], place: 'center', margins: [36, 3, 3] },
};

export const RoomPanel = (props: RoomPanelProps) => {
  const text = useWindowTexts();
  const rightsLevel = followSource(props.controls.room, (room) => room.rightsLevel);
  const hasGroup = followSource(props.controls.room, ({ policies }) => policies.group !== undefined);
  const [wantedPage, setWantedPage] = createSignal<RoomPage>(() =>
    props.wantedPage === 'settings' ? 'settings' : 'summary',
  );
  const page = (): RoomPage => {
    const room = { rightsLevel: rightsLevel() };
    return isRoomOwner(room) ? wantedPage() : 'summary';
  };
  onSettled(() => props.controls.navigator.commands.describeRoom(props.controls.room.visit.roomId));
  return (
    <div class={styles['place']} data-page={page()}>
      <Switch
        fallback={
          <Panel title={text(TITLES.summary)} rules={PAGE_RULES.summary} onClose={props.onClose}>
            <RoomSummary {...props} rightsLevel={rightsLevel()} onChoosePage={setWantedPage} />
          </Panel>
        }
      >
        <Match when={page() === 'settings'}>
          <RoomSettingsWindow
            controls={props.controls}
            friendsInside={props.controls.friends.friends}
            hasGroup={hasGroup()}
            roomId={props.controls.room.visit.roomId}
            onClose={props.onClose}
          />
        </Match>
        <Match when={page() === 'words'}>
          <Panel title={text(TITLES.words)} rules={PAGE_RULES.words} onClose={props.onClose}>
            <FilteredWords controls={props.controls.ownership} />
          </Panel>
        </Match>
      </Switch>
    </div>
  );
};
