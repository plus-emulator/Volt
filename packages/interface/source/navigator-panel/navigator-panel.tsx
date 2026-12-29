import { Match, onCleanup, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { RemoteSettings } from '../room-panel/remote-settings.tsx';
import { RoomBrowser } from './room-browser.tsx';
import { RoomCreator } from './room-creator.tsx';

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  const { navigator } = props.controls;
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
  const title = () => (isCreating() ? 'Create a room' : (editedRoom()?.name ?? 'Rooms'));
  onCleanup(navigator.stopCreating);
  onCleanup(stopEditing);
  return (
    <Panel title={title()} onClose={props.onClose}>
      <Switch fallback={<RoomBrowser controls={props.controls} onCreate={navigator.startCreating} />}>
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
  );
};
