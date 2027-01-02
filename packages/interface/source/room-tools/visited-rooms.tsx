import type { RoomTrail } from '@volt/world';
import { For } from 'solid-js';
import styles from './visited-rooms.module.css';

interface VisitedRoomsProps {
  readonly rooms: RoomTrail['visitedRooms'];
  readonly onEnter: (roomId: number) => void;
}

export const VisitedRooms = (props: VisitedRoomsProps) => (
  <div class={styles['visited']} data-part="small-panel">
    <For each={props.rooms}>
      {({ id, name }) => (
        <button class={styles['room']} type="button" onClick={() => props.onEnter(id)}>
          {name}
        </button>
      )}
    </For>
  </div>
);
