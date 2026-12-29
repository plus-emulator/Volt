import { Show } from 'solid-js';
import { writeDuration } from '../write-duration.ts';
import styles from './scoreboard.module.css';

interface ScoreboardProps {
  readonly teamScores: readonly number[];
  readonly secondsLeft: number | undefined;
}

const HURRY_SECONDS = 5;

export const Scoreboard = (props: ScoreboardProps) => (
  <div class={styles['board']}>
    <b class={styles['blue']} title="Blue team">
      {props.teamScores[0]}
    </b>
    <b class={styles['red']} title="Red team">
      {props.teamScores[1]}
    </b>
    <Show when={props.secondsLeft !== undefined}>
      <time class={styles['time']} data-hurry={(props.secondsLeft ?? 0) <= HURRY_SECONDS ? '' : undefined}>
        {writeDuration(props.secondsLeft ?? 0)}
      </time>
    </Show>
  </div>
);
