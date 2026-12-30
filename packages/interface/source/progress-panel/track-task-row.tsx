import { type TrackTask } from '@volt/world';
import { findTaskLevel } from './task-level.ts';
import type { ProgressText } from '../progress-controls.ts';
import { TaskPicture } from './task-picture.tsx';
import styles from './track-tasks.module.css';

interface TrackTaskRowProps {
  readonly trackId: string;
  readonly task: TrackTask;
  readonly description: ProgressText;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

export const describeLevelProgress = (progress: number, goal: number) => ({
  '--done': goal <= 0 ? 1 : Math.min(1, Math.max(0, progress / goal)),
});

export const TrackTaskRow = (props: TrackTaskRowProps) => {
  const level = () => props.task.levels[findTaskLevel(props.task)];
  return (
    <li>
      <button
        class={styles['task']}
        type="button"
        aria-pressed={props.isChosen ? 'true' : 'false'}
        onClick={() => props.onChoose()}
      >
        <TaskPicture trackId={props.trackId} task={props.task} />
        <strong class={styles['taskName']}>{props.description.title}</strong>
        <span class={styles['taskText']}>{props.description.text}</span>
        <span class={styles['taskBar']} style={describeLevelProgress(props.task.progress, level()?.goal ?? 0)} />
        <span class={styles['taskNumbers']}>
          {props.task.progress} / {level()?.goal ?? 0}
        </span>
        <span class={styles['taskPoints']}>{level()?.trackPoints ?? 0}</span>
      </button>
    </li>
  );
};
