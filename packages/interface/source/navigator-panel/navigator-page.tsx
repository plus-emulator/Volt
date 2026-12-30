import { Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { RemoteSettings } from '../room-panel/remote-settings.tsx';
import type { RunningSearch } from './follow-room-search.ts';
import type { NavigatorPanelProps } from './navigator-panel.tsx';
import { RoomCreator } from './room-creator.tsx';
import { RoomSearch } from './room-search.tsx';

interface NavigatorPageProps extends NavigatorPanelProps {
  readonly running: RunningSearch;
}

export const NavigatorPage = (props: NavigatorPageProps) => {
  const { navigator } = props.controls;
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  return (
    <Switch
      fallback={
        <RoomSearch
          controls={props.controls}
          running={props.running}
          onCreate={props.controls.startCreating}
          onClose={props.onClose}
        />
      }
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
            onClose={() => navigator.edit(undefined)}
          />
        )}
      </Match>
    </Switch>
  );
};
