import { createSignal, onCleanup, Show } from 'solid-js';
import type { ScreenPoint } from '../room-view.ts';
import type { Arena, PointedContestant } from '../snowstorm-controls.ts';
import styles from './contestant-tag.module.css';

interface ContestantTagProps {
  readonly contestant: PointedContestant;
  readonly followContestant: Arena['followContestant'];
}

export const ContestantTag = (props: ContestantTagProps) => {
  const [head, setHead] = createSignal<ScreenPoint | undefined>(undefined, { ownedWrite: true });
  onCleanup(props.followContestant({ accountId: props.contestant.playerId, kind: 'player' }, setHead));
  return (
    <Show when={head()}>
      {(point) => (
        <span
          class={styles['tag']}
          data-team={props.contestant.team}
          style={{ translate: `calc(${point().x}px - 50%) calc(${point().y}px - 100%)` }}
        >
          {props.contestant.name}
        </span>
      )}
    </Show>
  );
};
