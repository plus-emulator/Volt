import { Loading, Show } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './player-line.module.css';

interface PlayerLineProps {
  readonly player: { readonly name: string; readonly figure: string };
  readonly isOnline: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerLine = (props: PlayerLineProps) => (
  <span class={[styles['player'], !props.isOnline && styles['offline']]}>
    <span class={styles['face']}>
      <Show when={props.player.figure}>
        {(figure) => (
          <Loading>
            <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} loadPortrait={props.loadPortrait} />
          </Loading>
        )}
      </Show>
    </span>
    <span class={styles['name']}>{props.player.name}</span>
  </span>
);
