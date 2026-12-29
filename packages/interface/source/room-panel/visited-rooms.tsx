import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-panel.module.css';

interface VisitedRoomsProps {
  readonly navigation: Pick<NavigatorControls, 'enterRoom' | 'trail'>;
  readonly roomId: number;
}

const MOST_SHOWN = 8;

export const VisitedRooms = (props: VisitedRoomsProps) => {
  const visitedRooms = followSource(props.navigation.trail, (trail) => trail.visitedRooms);
  const otherRooms = () =>
    visitedRooms()
      .filter(({ id }) => id !== props.roomId)
      .slice(0, MOST_SHOWN);
  return (
    <Show when={otherRooms().length > 0}>
      <div class={styles['visited']}>
        <span>Go back to:</span>
        <For each={otherRooms()}>
          {({ id, name }) => <PushButton onPress={() => props.navigation.enterRoom(id)}>{name}</PushButton>}
        </For>
      </div>
    </Show>
  );
};
