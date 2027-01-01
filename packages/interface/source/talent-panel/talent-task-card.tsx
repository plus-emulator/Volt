import type { TalentTask } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import cardStyles from './talent-card.module.css';
import styles from './talent-level.module.css';

interface TalentTaskCardProps {
  readonly task: TalentTask;
  readonly controls: Pick<HotelControls, 'badges'>;
  readonly onChoose: (task: TalentTask) => void;
}

export const TalentTaskCard = (props: TalentTaskCardProps) => {
  const { badges } = props.controls;
  const describeBadge = createMemo(() => badges.loadAchievementDescriber());
  const description = () => describeBadge()(props.task.badgeCode);
  return (
    <article class={[cardStyles['card'], styles['task']]} data-status={props.task.status}>
      <Show
        when={props.task.status !== 'locked'}
        fallback={<span class={[cardStyles['picture'], cardStyles['lock']]} />}
      >
        <img class={[cardStyles['picture'], styles['badge']]} src={badges.locateBadge(props.task.badgeCode)} alt="" />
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
      <Show when={props.task.status === 'finished'}>
        <span class={cardStyles['check']} />
      </Show>
    </article>
  );
};
