import { onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { followRoomSearch } from './follow-room-search.ts';
import { NavigatorPage } from './navigator-page.tsx';
import styles from './navigator-panel.module.css';
import { createPlaceKeeper, followSavedRules } from './window-place.ts';

export interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly onClose: () => void;
}

const CREATOR_RULES: WindowRules = { size: [585, 367], place: 'center', margins: [25, 6, 7] };

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  loadPanelArt('navigator');
  const { navigator } = props.controls;
  const readText = useWindowTexts();
  const running = followRoomSearch(props.controls);
  const searchRules = followSavedRules(props.controls);
  const { press, release } = createPlaceKeeper(props.controls);
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
  const searchTitle = () => readText(running.isBusy() ? 'navigator.title.is.busy' : 'navigator.title');
  const title = () => (isCreating() ? readText('navigator.createroom.title') : (editedRoom()?.name ?? searchTitle()));
  const isSearching = () => !isCreating() && !editedRoom();
  const rules = () => (isSearching() ? searchRules() : isCreating() ? CREATOR_RULES : undefined);
  onCleanup(navigator.stopCreating);
  onCleanup(stopEditing);
  return (
    <div
      class={styles['place']}
      onPointerDown={({ currentTarget }) => press(isSearching() ? currentTarget.firstElementChild : null)}
      onPointerUp={({ currentTarget }) => release(currentTarget.firstElementChild)}
    >
      <Panel title={title()} rules={rules()} onHelp={props.controls.openHelp} onClose={props.onClose}>
        <NavigatorPage {...props} running={running} />
      </Panel>
    </div>
  );
};
