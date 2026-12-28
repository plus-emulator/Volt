import type { Room } from '@volt/world';
import { For, Show } from 'solid-js';
import { followRoom } from '../follow-room.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './doorbell-card.module.css';

interface DoorbellCardProps {
  readonly room: Room;
  readonly onAnswer: (playerName: string, isWelcome: boolean) => void;
}

export const DoorbellCard = (props: DoorbellCardProps) => {
  const visitors = followRoom(props.room, (room) => room.visitorsAtDoor);
  return (
    <Show when={visitors().length > 0}>
      <ul class={styles['card']} aria-label="Visitors at the door">
        <For each={visitors()}>
          {(playerName) => (
            <li class={styles['visitor']}>
              <span class={styles['name']}>{playerName} rings the doorbell</span>
              <PushButton onPress={() => props.onAnswer(playerName, true)}>Let in</PushButton>
              <PushButton onPress={() => props.onAnswer(playerName, false)}>Refuse</PushButton>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
