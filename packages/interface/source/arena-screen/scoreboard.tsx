import { Show } from 'solid-js';
import styles from './scoreboard.module.css';

interface ScoreboardProps {
  readonly teamScores: readonly number[];
  readonly secondsLeft: number | undefined;
}

const SECONDS_PER_MINUTE = 60;
const HURRY_SECONDS = 5;

const writeTime = (seconds: number): string =>
  `${String(Math.floor(seconds / SECONDS_PER_MINUTE)).padStart(2, '0')}:${String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')}`;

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
        {writeTime(props.secondsLeft ?? 0)}
      </time>
    </Show>
  </div>
);
