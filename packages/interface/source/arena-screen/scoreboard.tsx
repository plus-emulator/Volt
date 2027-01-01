import { writeDuration } from '../write-duration.ts';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './scoreboard.module.css';

interface ScoreboardProps {
  readonly teamScores: readonly number[];
  readonly secondsLeft: number;
}

const HURRY_SECONDS = 5;

export const Scoreboard = (props: ScoreboardProps) => (
  <div class={styles['board']}>
    <b class={[styles['blue'], outlineStyles['outlined']]} title="Blue team">
      {props.teamScores[0]}
    </b>
    <b class={[styles['red'], outlineStyles['outlined']]} title="Red team">
      {props.teamScores[1]}
    </b>
    <time
      class={[styles['time'], outlineStyles['outlined']]}
      data-hurry={props.secondsLeft > 0 && props.secondsLeft <= HURRY_SECONDS ? '' : undefined}
    >
      {writeDuration(props.secondsLeft)}
    </time>
  </div>
);
