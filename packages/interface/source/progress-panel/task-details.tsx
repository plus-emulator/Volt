import { type TrackTask } from '@volt/world';
import { findTaskLevel } from './task-level.ts';
import { For, Show } from 'solid-js';
import type { ProgressText } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './task-details.module.css';
import { TaskPicture } from './task-picture.tsx';
import { describeLevelProgress } from './track-task-row.tsx';
import taskStyles from './track-tasks.module.css';

interface TaskDetailsProps {
  readonly trackId: string;
  readonly task: TrackTask;
  readonly description: ProgressText;
}

export const TaskDetails = (props: TaskDetailsProps) => {
  const text = useWindowTexts();
  return (
    <section class={taskStyles['details']}>
      <TaskPicture trackId={props.trackId} task={props.task} isLarge />
      <strong class={styles['name']}>{props.description.title}</strong>
      <p class={styles['text']}>{props.description.text}</p>
      <span class={styles['title']}>{text('reward_track.levels.title')}</span>
      <ol class={styles['levels']}>
        <For each={props.task.levels}>
          {(level, index) => (
            <li class={styles['level']} data-is-current={index() === findTaskLevel(props.task) ? '' : undefined}>
              <span>{text('reward_track.levels.level', { level: index() + 1 })}</span>
              <span class={taskStyles['taskBar']} style={describeLevelProgress(props.task.progress, level.goal)} />
              <span class={styles['progress']}>
                {props.task.progress} / {level.goal}
              </span>
              <span class={styles['done']} data-is-done={props.task.progress >= level.goal ? '' : undefined} />
              <span class={taskStyles['taskPoints']}>{level.trackPoints}</span>
            </li>
          )}
        </For>
      </ol>
      <Show when={props.description.hint}>
        <div class={styles['hint']}>
          <strong>{text('reward_track.levels.tip')}</strong>
          <p>{props.description.hint}</p>
        </div>
      </Show>
    </section>
  );
};
