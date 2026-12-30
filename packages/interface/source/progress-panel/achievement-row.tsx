import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';

interface AchievementRowProps {
  readonly achievement: Achievement;
  readonly controls: ProgressControls;
}

export const AchievementRow = (props: AchievementRowProps) => {
  const describer = createMemo(() => props.controls.badges.loadAchievementDescriber());
  const description = () => describer()(props.achievement.badgeCode);
  return (
    <ProgressRow
      iconUrl={props.controls.badges.locateBadge(props.achievement.badgeCode)}
      isAhead={countReachedLevels(props.achievement) === 0}
      title={description().title}
      text={description().text}
      bar={
        <Show when={!props.achievement.isFinished}>
          <ProgressBar
            label={description().title}
            progress={props.achievement.progress}
            goal={props.achievement.goal}
          />
        </Show>
      }
    >
      <span>
        {countReachedLevels(props.achievement)} of {props.achievement.levelCount}
      </span>
      <Show when={!props.achievement.isFinished && props.achievement.rewardAmount > 0}>
        <RewardOffer
          rewards={[
            {
              kind: 'currency',
              pointsType: props.achievement.rewardPointsType,
              amount: props.achievement.rewardAmount,
            },
          ]}
          status="ahead"
          controls={props.controls}
        />
      </Show>
    </ProgressRow>
  );
};
