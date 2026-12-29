import type { Friend } from '@volt/world';
import { createEffect, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { TextField } from '../text-field/text-field.tsx';
import { FoundPlayerRow } from './found-player-row.tsx';
import styles from './player-row.module.css';

const TYPING_PAUSE_MILLISECONDS = 250;

interface PlayerSearchProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const [query, setQuery] = createSignal('');
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);

  createEffect(
    () => query().trim(),
    (name) => {
      if (name === '') return undefined;
      const timer = setTimeout(() => props.controls.searchPlayers(name), TYPING_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <>
      <TextField type="search" label="Name of a player" onInput={setQuery} />
      <ul class={styles['rows']}>
        <Show when={query().trim() !== ''}>
          <For each={foundPlayers()} fallback={<li>No players found.</li>}>
            {(player) => (
              <FoundPlayerRow
                player={player}
                isFriend={props.friendsById.has(player.id)}
                controls={props.controls}
                loadPortrait={props.loadPortrait}
              />
            )}
          </For>
        </Show>
      </ul>
    </>
  );
};
