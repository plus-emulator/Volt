import type { FriendRequest } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import styles from './player-row.module.css';
import { ProfileButton } from './profile-button.tsx';

interface FriendRequestRowProps {
  readonly controls: FriendsControls;
  readonly request: FriendRequest;
  readonly isAccepted: boolean;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendRequestRow = (props: FriendRequestRowProps) => (
  <li class={styles['row']}>
    <ProfileButton
      accountId={props.request.playerId}
      playerName={props.request.name}
      onOpenProfile={props.onOpenProfile}
    />
    <span class={styles['name']}>{props.request.name}</span>
    <Show when={!props.isAccepted} fallback={<span class={styles['outcome']}>Accepted</span>}>
      <ArtButton
        icon="friend-accept"
        title="✓"
        label={`Accept ${props.request.name}`}
        onPress={() => props.controls.acceptRequest(props.request.playerId)}
      />
      <ArtButton
        icon="friend-decline"
        title="✕"
        label={`Decline ${props.request.name}`}
        onPress={() => props.controls.declineRequest(props.request.playerId)}
      />
    </Show>
  </li>
);
