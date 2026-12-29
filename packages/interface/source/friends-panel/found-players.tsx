import type { FoundPlayer } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { PlayerLine } from './player-line.tsx';
import styles from './player-row.module.css';

interface FoundPlayersProps {
  readonly title: string;
  readonly players: readonly FoundPlayer[];
  readonly controls: FriendsControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const FoundPlayers = (props: FoundPlayersProps) => (
  <section>
    <h3 class={styles['heading']}>
      {props.title} ({props.players.length})
    </h3>
    <For each={props.players}>
      {(player) => (
        <div class={styles['row']} title={player.motto}>
          <PlayerLine player={player} isOnline={player.isOnline} loadPortrait={props.loadPortrait} />
          <FriendButton accountId={player.id} playerName={player.name} controls={props.controls} />
          <Show when={props.controls.friends.friendsById.has(player.id)}>
            <ArtButton
              icon="small-message"
              title="Chat"
              label={`Send ${player.name} a message`}
              onPress={() => props.controls.openConversation(player.id)}
            />
          </Show>
          <ArtButton
            icon="small-profile"
            title="Profile"
            label={`Profile of ${player.name}`}
            onPress={() => props.onOpenProfile(player.id)}
          />
        </div>
      )}
    </For>
  </section>
);
