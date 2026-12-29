import type { FloorFurniture, HighScores } from '@volt/world';
import { For } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import styles from './high-score-board.module.css';
import { isTimed, writeScore } from './write-score.ts';

interface HighScoreBoardProps {
  readonly position: FloorFurniture['position'];
  readonly highScores: HighScores;
  readonly view: RoomView;
}

const RULE_TITLES: Readonly<Record<HighScores['rule'], string>> = {
  perTeam: 'Best teams',
  mostWins: 'Most wins',
  classic: 'Best scores',
  fastestTime: 'Fastest time',
  longestTime: 'Longest time',
};
const PERIOD_TITLES: Readonly<Record<HighScores['period'], string>> = {
  allTime: 'All time',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export const HighScoreBoard = (props: HighScoreBoardProps) => {
  const place = () => {
    const camera = props.view.cameraShift();
    const spot = props.view.locatePosition(props.position);
    return `${camera.x + spot.x}px ${camera.y + spot.y}px`;
  };
  return (
    <div class={styles['anchor']} style={{ translate: place() }}>
      <section class={styles['board']} aria-label="High scores">
        <h2 class={styles['title']}>
          {RULE_TITLES[props.highScores.rule]} – {PERIOD_TITLES[props.highScores.period]}
        </h2>
        <p class={styles['row']}>
          <span>Players</span>
          <span>{isTimed(props.highScores.rule) ? 'Time' : 'Score'}</span>
        </p>
        <ol class={styles['scores']}>
          <For each={props.highScores.scores}>
            {({ playerNames, score }) => (
              <li class={styles['row']}>
                <span class={styles['names']}>{playerNames.join(', ')}</span>
                <span>{writeScore(score, props.highScores.rule)}</span>
              </li>
            )}
          </For>
        </ol>
        <p class={styles['praise']}>Congratulations!</p>
      </section>
    </div>
  );
};
