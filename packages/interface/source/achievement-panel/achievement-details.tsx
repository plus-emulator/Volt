import { type Achievement, countReachedLevels, findReachedBadge } from '@volt/world';
import { Show } from 'solid-js';
import { AwaitedBadge } from '../awaited-badge/awaited-badge.tsx';
import type { BadgeText } from '../badge-controls.ts';
import { locatePointsImage } from '../currency.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './achievement-details.module.css';

interface AchievementDetailsProps {
  readonly achievement: Achievement;
  readonly description: BadgeText;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage'>;
}

export const AchievementDetails = (props: AchievementDetailsProps) => {
  const text = useWindowTexts();
  const isRewarded = () =>
    !props.achievement.isFinished && props.achievement.rewardAmount > 0 && props.achievement.rewardPointsType >= 0;
  return (
    <article class={styles['details']}>
      <span class={styles['badge']} data-reached={countReachedLevels(props.achievement) > 0 ? '' : undefined}>
        <AwaitedBadge url={props.controls.badges.locateBadge(findReachedBadge(props.achievement))} />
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
            subject={`${props.achievement.id} ${props.achievement.level}`}
            progress={props.achievement.progress - props.achievement.levelStart}
            goal={props.achievement.goal - props.achievement.levelStart}
            length={180}
            describe={(progress) =>
              text('achievements.details.progress', {
                progress: progress + props.achievement.levelStart,
                limit: props.achievement.goal,
              })
            }
          />
        </span>
      </Show>
    </article>
  );
};
