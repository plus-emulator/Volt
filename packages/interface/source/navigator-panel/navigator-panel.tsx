import { onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followRoomSearch } from './follow-room-search.ts';
import { NavigatorPage } from './navigator-page.tsx';
import styles from './navigator-panel.module.css';
import { describeRules, rememberPlace } from './window-place.ts';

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
  const searchRules = describeRules(navigator.window);
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
  const searchTitle = () => readText(running.isBusy() ? 'navigator.title.is.busy' : 'navigator.title');
  const title = () => (isCreating() ? readText('navigator.createroom.title') : (editedRoom()?.name ?? searchTitle()));
  const isSearching = () => !isCreating() && !editedRoom();
  onCleanup(navigator.stopCreating);
  onCleanup(stopEditing);
  return (
    <div
      class={styles['place']}
      onPointerUp={({ currentTarget }) => {
        if (isSearching()) rememberPlace(props.controls, currentTarget.firstElementChild);
      }}
    >
      <Panel
        title={title()}
        rules={isSearching() ? searchRules : undefined}
        onHelp={props.controls.openHelp}
        onClose={props.onClose}
      >
        <NavigatorPage {...props} running={running} />
      </Panel>
    </div>
  );
};
