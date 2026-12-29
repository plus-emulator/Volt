import type { FriendRequest } from '@volt/world';
import { For, Show } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './player-row.module.css';
import { PlayerSummary } from './player-summary.tsx';

interface FriendRequestsProps {
  readonly controls: FriendsControls;
  readonly requests: readonly FriendRequest[];
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const FriendRequests = (props: FriendRequestsProps) => (
  <>
    <ul class={styles['rows']}>
      <For each={props.requests} fallback={<li>Nobody is waiting for your answer.</li>}>
        {({ figure, name, playerId }) => (
          <li class={styles['row']}>
            <PlayerSummary
              name={name}
              figure={figure}
              note="wants to be friends"
              isOnline
              loadPortrait={props.loadPortrait}
            />
            <PushButton onPress={() => props.controls.acceptRequest(playerId)}>Accept</PushButton>
            <PushButton onPress={() => props.controls.declineRequest(playerId)}>Decline</PushButton>
          </li>
        )}
      </For>
    </ul>
    <Show when={props.requests.length > 1}>
      <PushButton onPress={() => props.controls.declineAllRequests()}>Decline all</PushButton>
    </Show>
  </>
);
