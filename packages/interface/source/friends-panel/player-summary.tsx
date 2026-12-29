import { Loading, Show } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './player-summary.module.css';

interface PlayerSummaryProps {
  readonly name: string;
  readonly figure: string;
  readonly note: string;
  readonly isOnline: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerSummary = (props: PlayerSummaryProps) => (
  <span class={[styles['player'], !props.isOnline && styles['offline']]}>
    <span class={styles['face']}>
      <Show when={props.figure}>
        {(figure) => (
          <Loading>
            <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} loadPortrait={props.loadPortrait} />
          </Loading>
        )}
      </Show>
    </span>
    <span class={styles['words']}>
      <b class={styles['name']}>{props.name}</b>
      <span class={styles['note']}>{props.note}</span>
    </span>
  </span>
);
