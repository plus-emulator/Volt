import type { FriendRequest } from '@volt/world';
import { For } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import footerStyles from './friend-list-footer.module.css';
import { PlayerSummary } from './player-summary.tsx';
import styles from './player-row.module.css';

interface FriendRequestsProps {
  readonly controls: FriendsControls;
  readonly requests: readonly FriendRequest[];
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const FriendRequests = (props: FriendRequestsProps) => {
  const acceptAll = (): void => {
    for (const { playerId } of props.requests) props.controls.acceptRequest(playerId);
  };
  return (
    <>
      <ul class={styles['rows']}>
        <For each={props.requests} fallback={<li class={styles['row']}>No friend requests</li>}>
          {(request) => (
            <li class={styles['row']}>
              <PlayerSummary name={request.name} figure={request.figure} isOnline loadPortrait={props.loadPortrait} />
              <PushButton
                label={`Accept ${request.name}`}
                onPress={() => props.controls.acceptRequest(request.playerId)}
              >
                ✓
              </PushButton>
              <PushButton
                label={`Decline ${request.name}`}
                onPress={() => props.controls.declineRequest(request.playerId)}
              >
                ✕
              </PushButton>
            </li>
          )}
        </For>
      </ul>
      <footer class={footerStyles['footer']}>
        <div class={footerStyles['buttons']}>
          <PushButton isDisabled={props.requests.length === 0} onPress={acceptAll}>
            Accept all
          </PushButton>
          <PushButton isDisabled={props.requests.length === 0} onPress={props.controls.declineAllRequests}>
            Decline all
          </PushButton>
        </div>
      </footer>
    </>
  );
};
