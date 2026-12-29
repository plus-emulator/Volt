import { type PluginApi, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { PassTrack, StateMessage, TierView } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import type { SeasonPass } from '../season-pass.ts';
import { findRewardState, listRewards } from '../tier-rules.ts';
import styles from './reward-card.module.css';

interface RewardCardProps {
  readonly tier: TierView;
  readonly track: PassTrack;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

const MOST_SHOWN_REWARDS = 2;

export const RewardCard = (props: RewardCardProps) => {
  const rewards = () => listRewards(props.tier, props.track).map(readReward);
  const shownCount = () => (rewards().length > MOST_SHOWN_REWARDS ? 1 : MOST_SHOWN_REWARDS);
  const hiddenRewards = () => rewards().slice(shownCount());
  const state = () => findRewardState(props.tier, props.track, props.progress);
  const describeState = () =>
    state() === 'later'
      ? props.hotel.text('xp', { xp: props.tier.xpNeeded.toLocaleString() })
      : props.hotel.text(`reward.${state()}`);
  const press = (): void => {
    if (state() === 'locked') props.pass.buyGoldPass();
    else props.pass.claim(props.tier.level, props.track);
  };

  return (
    <Show when={rewards().length > 0}>
      <button
        class={[styles['card'], props.track === 'Gold' ? styles['gold'] : styles['free'], styles[state()]]}
        type="button"
        disabled={state() === 'later' || state() === 'claimed' || props.pass.isBusy()}
        onClick={press}
      >
        <span class={styles['rewards']}>
          <For each={rewards().slice(0, shownCount())}>
            {(reward) => (
              <span class={styles['reward']}>
                <span class={styles['picture']}>
                  <RewardImage reward={reward} describe={props.describe} isSmall={rewards().length > 1} />
                </span>
                {props.describe(reward).title}
              </span>
            )}
          </For>
          <Show when={hiddenRewards().length > 0}>
            <span
              title={hiddenRewards()
                .map((reward) => props.describe(reward).title)
                .join('\n')}
            >
              +{hiddenRewards().length}
            </span>
          </Show>
        </span>
        <span class={styles['state']}>{describeState()}</span>
      </button>
    </Show>
  );
};
