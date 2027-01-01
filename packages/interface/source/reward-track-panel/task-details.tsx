import type { TrackTask } from '@volt/world';
import { createEffect, For, Show } from 'solid-js';
import type { ProgressText } from '../progress-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './task-details.module.css';
import { findTaskLevel } from './task-level.ts';
import { TaskPicture } from '../task-picture/task-picture.tsx';
import pointStyles from './task-points.module.css';
import { TrackBar } from './track-bar.tsx';
import boxStyles from './track-box.module.css';

interface TaskLevelsProps {
  readonly task: TrackTask;
}

const TaskLevels = (props: TaskLevelsProps) => {
  const text = useWindowTexts();
  let list: HTMLOListElement | undefined;
  createEffect(
    () => props.task.id,
    () => {
      list?.children[findTaskLevel(props.task)]?.scrollIntoView({ block: 'nearest' });
    },
  );
  return (
    <ol ref={(element) => (list = element)} class={[styles['levels'], scrollStyles['thin']]}>
      <For each={props.task.levels}>
        {(level, index) => (
          <li
            class={[boxStyles['box'], styles['level']]}
            data-is-current={index() === findTaskLevel(props.task) ? '' : undefined}
          >
            <span class={styles['levelName']}>{text('reward_track.levels.level', { level: index() + 1 })}</span>
            <TrackBar level={index()} progress={props.task.progress} goal={level.goal} />
            <span class={styles['progress']}>
              {props.task.progress} / {level.goal}
            </span>
            <Show when={props.task.progress >= level.goal} fallback={<span />}>
              <span class={[boxStyles['check'], styles['done']]} />
            </Show>
            <span class={pointStyles['points']}>{level.trackPoints}</span>
          </li>
        )}
      </For>
    </ol>
  );
};

interface TaskDetailsProps {
  readonly trackId: string;
  readonly task: TrackTask;
  readonly description: ProgressText;
}

export const TaskDetails = (props: TaskDetailsProps) => {
  const text = useWindowTexts();
  return (
    <section class={[boxStyles['box'], boxStyles['plain'], styles['details']]}>
      <span class={styles['picture']}>
        <TaskPicture trackId={props.trackId} task={props.task} isLarge />
      </span>
      <strong class={styles['name']}>{props.description.title}</strong>
      <p class={styles['text']}>{props.description.text}</p>
      <span class={styles['title']}>{text('reward_track.levels.title')}</span>
      <TaskLevels task={props.task} />
      <Show when={props.description.hint}>
        <div class={styles['hint']}>
          <strong>{text('reward_track.levels.tip')}</strong>
          <p>{props.description.hint}</p>
        </div>
      </Show>
    </section>
  );
};
