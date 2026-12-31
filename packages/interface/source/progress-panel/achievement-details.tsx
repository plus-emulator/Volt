import { type Achievement, countReachedLevels, findReachedBadge } from '@volt/world';
import { Show } from 'solid-js';
import type { BadgeText } from '../badge-controls.ts';
import { locatePointsImage } from '../currency.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './achievement-details.module.css';

interface AchievementDetailsProps {
  readonly achievement: Achievement;
  readonly description: BadgeText;
  readonly controls: ProgressControls;
}

export const AchievementDetails = (props: AchievementDetailsProps) => {
  const text = useWindowTexts();
  const isRewarded = () => !props.achievement.isFinished && props.achievement.rewardAmount > 0;
  const values = () => ({ progress: props.achievement.progress, limit: props.achievement.goal });
  return (
    <article class={styles['details']}>
      <span class={styles['badge']} data-reached={countReachedLevels(props.achievement) > 0 ? '' : undefined}>
        <img src={props.controls.badges.locateBadge(findReachedBadge(props.achievement))} alt="" />
      </span>
      <h4 class={styles['name']}>{props.description.title}</h4>
      <p class={styles['text']}>{props.description.text}</p>
      <Show when={isRewarded()}>
        <p class={styles['reward']}>
          {text('achievements.details.reward')} <b>{props.achievement.rewardAmount}</b>
          <img src={props.controls.locateImage(locatePointsImage(props.achievement.rewardPointsType))} alt="" />
        </p>
      </Show>
      <b class={styles['level']}>
        {text('achievements.details.level', {
          level: countReachedLevels(props.achievement),
          limit: props.achievement.levelCount,
        })}
      </b>
      <Show when={!props.achievement.isFinished}>
        <span class={styles['bar']}>
          <ProgressBar
            label={text('achievements.details.progress', values())}
            progress={props.achievement.progress - props.achievement.levelStart}
            goal={props.achievement.goal - props.achievement.levelStart}
            isLabelShown
          />
        </span>
      </Show>
    </article>
  );
};
