import type { TrackTask } from '@volt/world';
import type { ProgressText } from '../progress-controls.ts';
import { findTaskLevel } from './task-level.ts';
import { TaskPicture } from '../task-picture/task-picture.tsx';
import pointStyles from './task-points.module.css';
import { TrackBar } from './track-bar.tsx';
import boxStyles from './track-box.module.css';
import styles from './track-task-row.module.css';

interface TrackTaskRowProps {
  readonly trackId: string;
  readonly task: TrackTask;
  readonly description: ProgressText;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

export const TrackTaskRow = (props: TrackTaskRowProps) => {
  const level = () => props.task.levels[findTaskLevel(props.task)];
  const goal = () => level()?.goal ?? 0;
  return (
    <li>
      <button
        class={[boxStyles['box'], boxStyles['choice'], styles['task']]}
        type="button"
        aria-pressed={props.isChosen ? 'true' : 'false'}
        onClick={() => props.onChoose()}
      >
        <span class={styles['picture']}>
          <TaskPicture trackId={props.trackId} task={props.task} />
        </span>
        <strong class={styles['name']}>{props.description.title}</strong>
        <span class={styles['text']} title={props.description.text}>
          {props.description.text}
        </span>
        <span class={styles['bar']}>
          <TrackBar level={findTaskLevel(props.task)} progress={props.task.progress} goal={goal()} />
        </span>
        <span class={styles['numbers']}>
          {props.task.progress} / {goal()}
        </span>
        <span class={[boxStyles['box'], boxStyles['plain'], styles['points']]}>
          <span class={pointStyles['points']}>{level()?.trackPoints ?? 0}</span>
        </span>
      </button>
    </li>
  );
};
