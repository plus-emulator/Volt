import { Show } from 'solid-js';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './player-summary.module.css';

interface PlayerSummaryProps {
  readonly name: string;
  readonly figure: string;
  readonly note?: string;
  readonly isOnline: boolean;
}

export const PlayerSummary = (props: PlayerSummaryProps) => (
  <span class={[styles['player'], props.note === undefined && styles['line'], !props.isOnline && styles['offline']]}>
    <span class={styles['face']}>
      <Show when={props.figure}>{(figure) => <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} />}</Show>
    </span>
    <Show when={props.note !== undefined} fallback={<span class={styles['name']}>{props.name}</span>}>
      <span class={styles['words']}>
        <b class={styles['name']}>{props.name}</b>
        <span class={styles['note']}>{props.note}</span>
      </span>
    </Show>
  </span>
);
