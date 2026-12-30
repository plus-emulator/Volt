import type { FoundPlayer } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import styles from './player-row.module.css';
import { ProfileButton } from './profile-button.tsx';
import { ProfileChoice } from './profile-choice.tsx';

interface FoundPlayersProps {
  readonly heading: string;
  readonly players: readonly FoundPlayer[];
  readonly ownId: number;
  readonly controls: FriendsControls;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FoundPlayers = (props: FoundPlayersProps) => {
  const friendsById = followSource(props.controls.friends, (friends) => friends.friendsById);
  const askedNames = followSource(props.controls.friends, (friends) => friends.askedNames);
  const canAsk = ({ id, name }: FoundPlayer): boolean =>
    id !== props.ownId && !friendsById().has(id) && !askedNames().has(name);
  return (
    <>
      <h3 class={styles['heading']}>{props.heading}</h3>
      <For each={props.players}>
        {(player) => (
          <div class={styles['row']} title={player.motto}>
            <Show
              when={isPhone()}
              fallback={
                <>
                  <span class={styles['face']} />
                  <ProfileButton accountId={player.id} playerName={player.name} onOpenProfile={props.onOpenProfile} />
                  <span class={styles['name']}>{player.name}</span>
                </>
              }
            >
              <ProfileChoice player={player} note={player.motto} onPress={() => props.onOpenProfile(player.id)} />
            </Show>
            <Show when={canAsk(player)}>
              <ArtButton
                icon="friend-ask-for-friend"
                title="+"
                label={`Send ${player.name} a friend request`}
                onPress={() => props.controls.requestFriendship(player.name)}
              />
            </Show>
            <Show when={friendsById().has(player.id)}>
              <ArtButton
                icon={isPhone() ? 'conversations' : 'friend-start-chat'}
                title="✉"
                label={`Send ${player.name} a message`}
                onPress={() => props.controls.openConversation(player.id)}
              />
            </Show>
          </div>
        )}
      </For>
    </>
  );
};
