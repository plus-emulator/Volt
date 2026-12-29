import type { Player, Room } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { FavouriteButtons } from '../favourite-buttons/favourite-buttons.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { RoomEventControls } from '../room-event-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { FilteredWords } from './filtered-words.tsx';
import { OwnerTabs } from './owner-tabs.tsx';
import { RoomRating } from './room-rating.tsx';
import { RoomSafetyButtons } from './room-safety-buttons.tsx';
import { RoomShortcuts } from './room-shortcuts.tsx';
import { RunningEvent } from './running-event.tsx';
import { VisitedRooms } from './visited-rooms.tsx';
import styles from './room-panel.module.css';

interface RoomPanelProps {
  readonly events: RoomEventControls;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly player: Player;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly onOpenChatHistory: () => void;
  readonly onReport: () => void;
  readonly onEditFloor: () => void;
  readonly onClose: () => void;
}

const RIGHTS_HOLDER = 1;
const ROOM_OWNER = 4;

export const RoomPanel = (props: RoomPanelProps) => {
  const rightsLevel = followSource(props.room, (room) => room.rightsLevel);
  const group = followSource(props.room, (room) => room.policies.group);
  return (
    <Panel title="This room" onClose={props.onClose}>
      <div class={styles['room']}>
        <Show when={group()}>
          {(shown) => <GroupLink group={shown()} note="The group of this room" controls={props.groups} />}
        </Show>
        <FavouriteButtons navigation={props.navigation} roomId={props.room.visit.roomId} />
        <RoomRating controls={props.reputation} player={props.player} />
        <RoomShortcuts roomId={props.room.visit.roomId} onOpenChatHistory={props.onOpenChatHistory} />
        <VisitedRooms navigation={props.navigation} roomId={props.room.visit.roomId} />
        <RunningEvent controls={props.events} room={props.room} />
        <RoomSafetyButtons
          controls={props.ownership}
          room={props.room}
          onReport={props.onReport}
          onEditFloor={props.onEditFloor}
        />
        <Switch>
          <Match when={rightsLevel() === ROOM_OWNER}>
            <OwnerTabs
              navigation={props.navigation}
              controls={props.ownership}
              friends={props.friends.friends}
              room={props.room}
            />
          </Match>
          <Match when={rightsLevel() === RIGHTS_HOLDER}>
            <FilteredWords controls={props.ownership} />
          </Match>
        </Switch>
      </div>
    </Panel>
  );
};
