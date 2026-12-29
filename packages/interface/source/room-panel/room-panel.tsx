import type { Room } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { FilteredWords } from './filtered-words.tsx';
import { OwnerTabs } from './owner-tabs.tsx';
import { FavouriteButtons } from './favourite-buttons.tsx';
import styles from './room-panel.module.css';

interface RoomPanelProps {
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly room: Room;
  readonly onClose: () => void;
}

const RIGHTS_HOLDER = 1;
const ROOM_OWNER = 4;

export const RoomPanel = (props: RoomPanelProps) => {
  const rightsLevel = followSource(props.room, (room) => room.rightsLevel);
  return (
    <Panel title="This room" onClose={props.onClose}>
      <div class={styles['room']}>
        <FavouriteButtons navigation={props.navigation} roomId={props.room.visit.roomId} />
        <Switch>
          <Match when={rightsLevel() === ROOM_OWNER}>
            <OwnerTabs navigation={props.navigation} controls={props.ownership} room={props.room} />
          </Match>
          <Match when={rightsLevel() === RIGHTS_HOLDER}>
            <FilteredWords controls={props.ownership} />
          </Match>
        </Switch>
      </div>
    </Panel>
  );
};
