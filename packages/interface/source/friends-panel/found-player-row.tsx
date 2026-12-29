import type { FoundPlayer } from '@volt/world';
import { Show } from 'solid-js';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './player-row.module.css';
import { PlayerSummary } from './player-summary.tsx';

interface FoundPlayerRowProps {
  readonly player: FoundPlayer;
  readonly isFriend: boolean;
  readonly controls: FriendsControls;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const FoundPlayerRow = (props: FoundPlayerRowProps) => (
  <li class={styles['row']}>
    <PlayerSummary
      name={props.player.name}
      figure={props.player.figure}
      note={props.player.motto}
      isOnline={props.player.isOnline}
      loadPortrait={props.loadPortrait}
    />
    <Show when={props.isFriend}>
      <PushButton onPress={() => props.controls.openConversation(props.player.id)}>Message</PushButton>
    </Show>
    <FriendButton accountId={props.player.id} playerName={props.player.name} controls={props.controls} />
  </li>
);
