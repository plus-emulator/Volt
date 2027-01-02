import { onCleanup, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { createHelpOpener } from '../help-page-opener.ts';
import { RoomSettingsWindow } from '../room-panel/room-settings-window.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followRoomSearch } from './follow-room-search.ts';
import { RoomSearch } from './room-search.tsx';
import styles from './navigator-panel.module.css';
import { createPlaceKeeper, followSavedRules } from './window-place.ts';

export interface NavigatorPanelProps {
  readonly controls: Pick<
    HotelControls,
    | 'campaigns'
    | 'contributions'
    | 'groups'
    | 'links'
    | 'locateImage'
    | 'navigator'
    | 'openHelpPage'
    | 'ownership'
    | 'player'
    | 'profile'
  >;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  loadPanelArt('navigator');
  const { edit, editedRoom } = props.controls.navigator.browsing;
  const readText = useWindowTexts();
  const running = followRoomSearch(props.controls.navigator);
  const rules = followSavedRules(props.controls.navigator);
  const { press, release } = createPlaceKeeper(props.controls.navigator);
  const stopEditing = (): void => edit(undefined);
  onCleanup(stopEditing);
  return (
    <>
      <div
        class={styles['place']}
        onPointerDown={({ currentTarget }) => press(currentTarget.firstElementChild)}
        onPointerUp={({ currentTarget }) => release(currentTarget.firstElementChild)}
      >
        <Panel
          title={readText(running.isBusy() ? 'navigator.title.is.busy' : 'navigator.title')}
          rules={rules()}
          onHelp={createHelpOpener(props.controls, 'navigator')}
          onClose={props.onClose}
        >
          <RoomSearch controls={props.controls} running={running} onCreate={props.onCreate} onClose={props.onClose} />
        </Panel>
      </div>
      <Show when={editedRoom()} keyed>
        {(listing) => (
          <RoomSettingsWindow
            controls={props.controls}
            hasGroup={listing.group !== undefined}
            roomId={listing.id}
            onClose={stopEditing}
          />
        )}
      </Show>
    </>
  );
};
