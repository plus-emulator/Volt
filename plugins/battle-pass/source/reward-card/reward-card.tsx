import type { PluginApi, Reward, RewardDescriber } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { PassTrack, StateMessage, TierView } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { findRewardState, listRewards } from '../tier-rules.ts';
import { RewardCommand } from './reward-command.tsx';
import styles from './reward-card.module.css';

interface RewardCardProps {
  readonly tier: TierView;
  readonly track: PassTrack;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

interface CardRewardsProps extends Pick<RewardCardProps, 'describe' | 'hotel'> {
  readonly rewards: readonly Reward[];
}

const MOST_SHOWN_REWARDS = 2;

const CardRewards = (props: CardRewardsProps) => {
  const shownCount = () => (props.rewards.length > MOST_SHOWN_REWARDS ? 1 : MOST_SHOWN_REWARDS);
  const hiddenRewards = () => props.rewards.slice(shownCount());
  const describeHidden = () =>
    hiddenRewards()
      .map((reward) => props.describe(reward).title)
      .join('\n');
  return (
    <div class={styles['rewards']} data-several={props.rewards.length > 1 ? '' : undefined}>
      <For each={props.rewards.slice(0, shownCount())}>
        {(reward) => (
          <span class={styles['reward']} title={props.describe(reward).title}>
            <span class={styles['picture']}>
              <RewardPicture
                reward={reward}
                describe={props.describe}
                hotel={props.hotel}
                isSmall={props.rewards.length > 1}
              />
            </span>
            <span class={styles['title']} data-kind={reward.kind}>
              {props.describe(reward).title}
            </span>
          </span>
        )}
      </For>
      <Show when={hiddenRewards().length > 0}>
        <span class={styles['more']} title={describeHidden()}>
          +{hiddenRewards().length}
        </span>
      </Show>
    </div>
  );
};

export const RewardCard = (props: RewardCardProps) => {
  const state = () => findRewardState(props.tier, props.track, props.progress);
  return (
    <div
      class={styles['card']}
      data-track={props.track}
      data-state={state()}
      data-current={props.tier.level === props.progress.level ? '' : undefined}
      data-reached={props.tier.xpNeeded <= props.progress.xp ? '' : undefined}
      data-waiting={props.pass.isClaiming(props.tier.level, props.track) ? '' : undefined}
    >
      <Show when={state() !== 'empty'}>
        <CardRewards
          rewards={listRewards(props.tier, props.track).map(readReward)}
          describe={props.describe}
          hotel={props.hotel}
        />
        <RewardCommand state={state()} tier={props.tier} track={props.track} pass={props.pass} hotel={props.hotel} />
      </Show>
    </div>
  );
};
