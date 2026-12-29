import type { Room } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-panel.module.css';

interface RoomDeletionProps {
  readonly room: Room;
  readonly roomName: string;
  readonly onDelete: () => void;
}

export const RoomDeletion = (props: RoomDeletionProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  const hasGroup = followSource(props.room, (room) => room.policies.group !== undefined);
  return (
    <div class={styles['buttons']}>
      <Show
        when={isAsking()}
        fallback={
          <LinkButton isAlarming isDisabled={hasGroup()} onPress={() => setIsAsking(true)}>
            {hasGroup() ? 'A group lives here, so you cannot delete this room' : 'Delete this room'}
          </LinkButton>
        }
      >
        <span class={styles['question']}>
          Delete {props.roomName} for good? Furniture goes back to the players who own it.
        </span>
        <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
        <PushButton onPress={props.onDelete}>Delete</PushButton>
      </Show>
    </div>
  );
};
