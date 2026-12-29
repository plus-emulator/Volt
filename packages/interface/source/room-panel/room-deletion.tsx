import type { Room } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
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
      <LinkButton isAlarming isDisabled={hasGroup()} onPress={() => setIsAsking(true)}>
        {hasGroup() ? 'A group lives here, so you cannot delete this room' : 'Delete this room'}
      </LinkButton>
      <Show when={isAsking()}>
        <ConfirmationCard
          question="Delete this room?"
          consequence={`This deletes ${props.roomName} for good. Furniture goes back to the players who own it.`}
          confirmTitle="Delete this room"
          onConfirm={props.onDelete}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </div>
  );
};
