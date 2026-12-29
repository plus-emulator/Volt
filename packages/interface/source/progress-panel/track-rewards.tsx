import { findRewardStatus, type RewardTrack, type TrackReward } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './track-rewards.module.css';

interface TrackRewardsProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
}

const STATUS_ORDER = ['ready', 'ahead', 'claimed'] as const;

export const TrackRewards = (props: TrackRewardsProps) => {
  const findStatus = (reward: TrackReward) => findRewardStatus(props.track, reward);
  const sorted = () =>
    props.track.rewards.toSorted(
      (first, second) => STATUS_ORDER.indexOf(findStatus(first)) - STATUS_ORDER.indexOf(findStatus(second)),
    );
  return (
    <ul class={styles['rewards']} aria-label="Rewards">
      <For each={sorted()} keyed={({ id }) => id}>
        {(trackReward) => (
          <li class={[styles['reward'], trackReward().isPremium && styles['premium']]}>
            <span>
              {trackReward().requiredPoints} points
              <Show when={trackReward().isPremium}>, premium</Show>
            </span>
            <RewardOffer
              rewards={[trackReward().reward]}
              status={findStatus(trackReward())}
              controls={props.controls}
              onClaim={() => props.controls.commands.claimTrackReward(props.track.id, trackReward().id)}
            />
          </li>
        )}
      </For>
    </ul>
  );
};
