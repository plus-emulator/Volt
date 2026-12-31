import { onCleanup, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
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
  readonly controls: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  loadPanelArt('navigator');
  const { navigator } = props.controls;
  const readText = useWindowTexts();
  const running = followRoomSearch(props.controls);
  const rules = followSavedRules(props.controls);
  const { press, release } = createPlaceKeeper(props.controls);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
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
          <RoomSearch
            controls={props.controls}
            running={running}
            onCreate={props.controls.startCreating}
            onClose={props.onClose}
          />
        </Panel>
      </div>
      <Show when={editedRoom()} keyed>
        {(listing) => (
          <RoomSettingsWindow
            navigation={props.controls}
            controls={props.ownership}
            hasGroup={listing.group !== undefined}
            roomId={listing.id}
            onClose={stopEditing}
          />
        )}
      </Show>
    </>
  );
};
