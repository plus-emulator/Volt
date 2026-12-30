import { Match, onCleanup, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { RemoteSettings } from '../room-panel/remote-settings.tsx';
import styles from './navigator-panel.module.css';
import { RoomCreator } from './room-creator.tsx';
import { RoomSearch } from './room-search.tsx';

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly onClose: () => void;
}

const SEARCH_RULES: WindowRules = {
  size: ['auto', 628],
  resize: { least: [0, 500], most: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY] },
};

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  loadPanelArt('navigator');
  const { navigator } = props.controls;
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
  const title = () => (isCreating() ? 'Create a room' : (editedRoom()?.name ?? 'Navigator'));
  const isSearching = () => !isCreating() && !editedRoom();
  onCleanup(navigator.stopCreating);
  onCleanup(stopEditing);
  return (
    <div class={styles['place']}>
      <Panel
        title={title()}
        rules={isSearching() ? SEARCH_RULES : undefined}
        onHelp={props.controls.openHelp}
        onClose={props.onClose}
      >
        <Switch
          fallback={<RoomSearch controls={props.controls} onCreate={navigator.startCreating} onClose={props.onClose} />}
        >
          <Match when={isCreating()}>
            <RoomCreator controls={props.controls} onCancel={navigator.stopCreating} />
          </Match>
          <Match when={editedRoom()}>
            {(listing) => (
              <RemoteSettings
                listing={listing()}
                navigation={props.controls}
                controls={props.ownership}
                onClose={stopEditing}
              />
            )}
          </Match>
        </Switch>
      </Panel>
    </div>
  );
};
