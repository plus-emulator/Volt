import type { FloorFurniture, HighScores } from '@volt/world';
import { For } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { pinAbove } from '../pin-above.ts';
import type { RoomView } from '../room-view.ts';
import thinScrollbar from '../thin-scrollbar/thin-scrollbar.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './high-score-board.module.css';
import { isTimed, writeScore } from './write-score.ts';
import '../window-foundation.css';

interface HighScoreBoardProps {
  readonly position: FloorFurniture['position'];
  readonly highScores: HighScores;
  readonly view: RoomView;
}

const RULE_KEYS: Readonly<Record<HighScores['rule'], WindowTextKey>> = {
  perTeam: 'high.score.display.scoretype.perteam',
  mostWins: 'high.score.display.scoretype.mostwins',
  classic: 'high.score.display.scoretype.classic',
  fastestTime: 'high.score.display.scoretype.fastesttime',
  longestTime: 'high.score.display.scoretype.longesttime',
};
const PERIOD_KEYS: Readonly<Record<HighScores['period'], WindowTextKey>> = {
  allTime: 'high.score.display.cleartype.alltime',
  daily: 'high.score.display.cleartype.daily',
  weekly: 'high.score.display.cleartype.weekly',
  monthly: 'high.score.display.cleartype.monthly',
};

export const HighScoreBoard = (props: HighScoreBoardProps) => {
  loadPanelArt('high-score');
  const text = useWindowTexts();
  return (
    <div
      class={styles['place']}
      style={{ translate: pinAbove(props.view.roomShift(), props.view.locatePosition(props.position)) }}
    >
      <section class={styles['board']} data-part="high-scores" aria-label="High scores">
        <h2 class={styles['title']} data-part="title">
          {text('high.score.display.caption', {
            scoretype: text(RULE_KEYS[props.highScores.rule]),
            cleartype: text(PERIOD_KEYS[props.highScores.period]),
          })}
        </h2>
        <p class={styles['header']}>
          <span>{text('high.score.display.users.header')}</span>
          <span>{text(`high.score.display.${isTimed(props.highScores.rule) ? 'time' : 'score'}.header`)}</span>
        </p>
        <ol class={`${styles['scores']} ${thinScrollbar['thin']}`}>
          <For each={props.highScores.scores} keyed={false}>
            {(entry) => (
              <li class={styles['row']}>
                <span class={styles['names']} title={entry().playerNames.join(', ')}>
                  {entry().playerNames.join(', ')}
                </span>
                <span>{writeScore(entry().score, props.highScores.rule)}</span>
              </li>
            )}
          </For>
        </ol>
        <span class={styles['cup']} />
        <p class={styles['praise']}>{text('high.score.display.congratulations.footer')}</p>
      </section>
    </div>
  );
};
