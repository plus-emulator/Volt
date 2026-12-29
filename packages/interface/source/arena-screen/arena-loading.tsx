import type { OpenArena } from '@volt/world';
import { For } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { TeamPlace } from '../team-place/team-place.tsx';
import styles from './arena-loading.module.css';

interface ArenaLoadingProps {
  readonly arena: OpenArena;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const ArenaLoading = (props: ArenaLoadingProps) => (
  <div class={styles['loading']}>
    <h2 class={styles['title']}>Get ready!</h2>
    <p class={styles['name']}>{props.arena.name}</p>
    <div class={styles['players']}>
      <For each={props.arena.players}>
        {(player) => (
          <TeamPlace
            team={player.team}
            member={player}
            isReady={props.arena.readyPlayerIds.has(player.playerId)}
            loadPortrait={props.loadPortrait}
          />
        )}
      </For>
    </div>
    <p class={styles['name']}>Waiting for players…</p>
  </div>
);
