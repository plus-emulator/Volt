import type { TalentTask } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import styles from './talent-level.module.css';

interface TalentTaskCardProps {
  readonly task: TalentTask;
  readonly controls: ProgressControls;
  readonly onChoose: (task: TalentTask) => void;
}

export const TalentTaskCard = (props: TalentTaskCardProps) => {
  const { badges } = props.controls;
  const describeBadge = createMemo(() => badges.loadAchievementDescriber());
  const description = () => describeBadge()(props.task.badgeCode);
  return (
    <article class={styles['task']} data-status={props.task.status}>
      <Show when={props.task.status !== 'locked'} fallback={<span class={styles['locked']} />}>
        <img class={styles['badge']} src={badges.locateBadge(props.task.badgeCode)} alt="" />
      </Show>
      <h4 class={styles['taskTitle']}>{description().title.toUpperCase()}</h4>
      <p class={styles['taskText']}>{description().text}</p>
      <Show when={props.task.status === 'open'}>
        <button
          type="button"
          class={styles['choose']}
          aria-label={description().title}
          onClick={() => props.onChoose(props.task)}
        />
        <span
          class={styles['taskBar']}
          title={`${props.task.progress}/${props.task.goal}`}
          style={{ '--done': props.task.goal > 0 ? props.task.progress / props.task.goal : 0 }}
        />
      </Show>
    </article>
  );
};
