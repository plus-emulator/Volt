import type { Player } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomView } from '../room-view.ts';
import type { OwnContestant } from '../snowstorm-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './own-score.module.css';

interface OwnScoreProps {
  readonly own: OwnContestant;
  readonly player: Player;
  readonly loadPortrait: RoomView['loadPortrait'];
}

type Standing = Pick<OwnContestant, 'hitPoints' | 'score'> & { readonly turn: 'gained' | 'hurt' | 'even' };

const MOST_HIT_POINTS = 5;

const findTurn = ({ hitPoints, score }: OwnContestant, before: Standing | undefined): Standing['turn'] => {
  if (!before) return 'even';
  if (hitPoints < before.hitPoints) return 'hurt';
  return score > before.score ? 'gained' : 'even';
};

const isSameStanding = (first: Standing, second: Standing): boolean =>
  first.hitPoints === second.hitPoints && first.score === second.score;

export const OwnScore = (props: OwnScoreProps) => {
  const figure = followSource(props.player, ({ details }) => details?.figure);
  const standing = createMemo<Standing>(
    (before) => ({ hitPoints: props.own.hitPoints, score: props.own.score, turn: findTurn(props.own, before) }),
    { equals: isSameStanding },
  );
  return (
    <div class={styles['card']}>
      <span class={styles['face']}>
        <Show when={figure()}>
          {(shown) => (
            <Loading>
              <SpeakerFace speaker={{ figure: shown(), kind: 'player' }} loadPortrait={props.loadPortrait} />
            </Loading>
          )}
        </Show>
      </span>
      <span class={styles['energy']} style={{ '--energy': `var(--icon-energy-${standing().hitPoints})` }}>
        {`Energy ${standing().hitPoints} of ${MOST_HIT_POINTS}`}
      </span>
      <Show when={standing()} keyed>
        {({ score, turn }) => (
          <b class={styles['score']} data-turn={turn}>
            {score}
          </b>
        )}
      </Show>
    </div>
  );
};
