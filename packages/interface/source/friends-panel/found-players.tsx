import type { FoundPlayer } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { PlayerSummary } from './player-summary.tsx';
import styles from './player-row.module.css';

interface FoundPlayersProps {
  readonly title: string;
  readonly players: readonly FoundPlayer[];
  readonly controls: FriendsControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const FoundPlayers = (props: FoundPlayersProps) => {
  const friendsById = followSource(props.controls.friends, (friends) => friends.friendsById);
  const askedNames = followSource(props.controls.friends, (friends) => friends.askedNames);
  return (
    <section>
      <h3 class={styles['heading']}>
        {props.title} ({props.players.length})
      </h3>
      <For each={props.players}>
        {(player) => (
          <div class={styles['row']} title={player.motto}>
            <PlayerSummary
              name={player.name}
              figure={player.figure}
              isOnline={player.isOnline}
              loadPortrait={props.loadPortrait}
            />
            <Show when={!friendsById().has(player.id) && !askedNames().has(player.name)}>
              <ArtButton
                icon="friend-ask-for-friend"
                title="Add"
                label={`Send ${player.name} a friend request`}
                onPress={() => props.controls.requestFriendship(player.name)}
              />
            </Show>
            <Show when={friendsById().has(player.id)}>
              <ArtButton
                icon="friend-start-chat"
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
};
