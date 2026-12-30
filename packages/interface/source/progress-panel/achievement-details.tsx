import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { locatePointsImage } from '../currency.ts';
import { fillText } from '../fill-text.ts';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { AchievementBar } from '../achievement-bar/achievement-bar.tsx';
import styles from './achievement-details.module.css';

interface AchievementDetailsProps {
  readonly achievement: Achievement;
  readonly describe: ProgressDescriber;
  readonly controls: ProgressControls;
}

export const AchievementDetails = (props: AchievementDetailsProps) => {
  const describer = createMemo(() => props.controls.badges.loadAchievementDescriber());
  const badge = () => describer()(props.achievement.badgeCode);
  const isRewarded = () => !props.achievement.isFinished && props.achievement.rewardAmount > 0;
  const values = () => ({ progress: props.achievement.progress, limit: props.achievement.goal });
  return (
    <article class={styles['details']}>
      <span class={styles['badge']} data-reached={countReachedLevels(props.achievement) > 0 ? '' : undefined}>
        <img src={props.controls.badges.locateBadge(props.achievement.badgeCode)} alt="" />
      </span>
      <h4 class={styles['name']}>{badge().title}</h4>
      <p class={styles['text']}>{badge().text}</p>
      <Show when={isRewarded()}>
        <p class={styles['reward']}>
          {props.describe('achievements.details.reward').title || 'Next level reward:'}{' '}
          <b>{props.achievement.rewardAmount}</b>
          <img src={props.controls.locateImage(locatePointsImage(props.achievement.rewardPointsType))} alt="" />
        </p>
      </Show>
      <b class={styles['level']}>
        {fillText(props.describe('achievements.details.level').title || 'Level %level%/%limit%', {
          level: countReachedLevels(props.achievement),
          limit: props.achievement.levelCount,
        })}
      </b>
      <Show when={!props.achievement.isFinished}>
        <span class={styles['bar']}>
          <AchievementBar
            text={fillText(props.describe('achievements.details.progress').title || '%progress%/%limit%', values())}
            progress={props.achievement.progress}
            goal={props.achievement.goal}
          />
        </span>
      </Show>
    </article>
  );
};
