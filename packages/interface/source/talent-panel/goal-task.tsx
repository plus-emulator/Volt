import type { TalentTrackName } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import cardStyles from './talent-card.module.css';
import styles from './talent-goal.module.css';

interface GoalTaskProps {
  readonly trackName: TalentTrackName;
  readonly badgeCode: string;
  readonly controls: Pick<HotelControls, 'badges' | 'progress'>;
}

export const GoalTask = (props: GoalTaskProps) => {
  const { badges } = props.controls;
  const { loadDescriber } = props.controls.progress;
  const text = useWindowTexts();
  const describer = createMemo(() => loadDescriber());
  const describeBadge = createMemo(() => badges.loadAchievementDescriber());
  const badge = () => describeBadge()(props.badgeCode);
  const guidance = () => describer()(`talent.track.task.action.${props.trackName}.${props.badgeCode}`).text;
  return (
    <div class={[cardStyles['card'], styles['task']]}>
      <img class={styles['badge']} src={badges.locateBadge(props.badgeCode)} alt="" />
      <h3>{badge().text}</h3>
      <p class={styles['name']}>{badge().title}</p>
      <Show when={guidance()}>
        <div class={styles['guidance']}>
          <h3>{text('talent.track.task.action.title')}</h3>
          <p>{guidance()}</p>
        </div>
      </Show>
    </div>
  );
};
