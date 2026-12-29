import { Show } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './player-summary.module.css';

interface PlayerSummaryProps {
  readonly name: string;
  readonly figure: string;
  readonly note?: string;
  readonly isOnline: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerSummary = (props: PlayerSummaryProps) => (
  <span class={[styles['player'], props.note === undefined && styles['line'], !props.isOnline && styles['offline']]}>
    <span class={styles['face']}>
      <Show when={props.figure}>
        {(figure) => <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} loadPortrait={props.loadPortrait} />}
      </Show>
    </span>
    <Show when={props.note !== undefined} fallback={<span class={styles['name']}>{props.name}</span>}>
      <span class={styles['words']}>
        <b class={styles['name']}>{props.name}</b>
        <span class={styles['note']}>{props.note}</span>
      </span>
    </Show>
  </span>
);
