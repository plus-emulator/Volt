import type { FoundPlayer } from '@volt/world';
import { For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { FoundPlayerRow } from './found-player-row.tsx';
import styles from './player-row.module.css';

interface FoundPlayersProps {
  readonly heading: string;
  readonly players: readonly FoundPlayer[];
  readonly ownId: number;
  readonly controls: FriendsControls;
  readonly onAsk: (playerName: string) => void;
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
          <FoundPlayerRow {...props} player={player} isFriend={friendsById().has(player.id)} canAsk={canAsk(player)} />
        )}
      </For>
    </>
  );
};
