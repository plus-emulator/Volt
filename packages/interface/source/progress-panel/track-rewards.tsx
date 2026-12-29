import { findRewardStatus, type RewardTrack, type TrackReward } from '@volt/world';
import { For } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './track-rewards.module.css';

interface TrackRewardsProps {
  readonly track: RewardTrack;
  readonly controls: ProgressControls;
}

export const TrackRewards = (props: TrackRewardsProps) => {
  const pointSteps = () =>
    [...new Set(props.track.rewards.map(({ requiredPoints }) => requiredPoints))].toSorted(
      (first, second) => first - second,
    );
  const placeReward = (reward: TrackReward) => ({
    'grid-column': String(pointSteps().indexOf(reward.requiredPoints) + 1),
    'grid-row': reward.isPremium ? '3' : '1',
  });
  return (
    <ul class={styles['rewards']} aria-label="Rewards">
      <For each={pointSteps()}>
        {(points, index) => (
          <li
            class={styles['points']}
            style={{ 'grid-column': String(index() + 1) }}
            data-is-reached={props.track.points >= points ? '' : undefined}
            aria-hidden="true"
          >
            {points}
          </li>
        )}
      </For>
      <For each={props.track.rewards} keyed={({ id }) => id}>
        {(trackReward) => (
          <li
            class={[styles['reward'], trackReward().isPremium && styles['premium']]}
            style={placeReward(trackReward())}
            aria-label={`${trackReward().requiredPoints} points${trackReward().isPremium ? ', premium' : ''}`}
          >
            <RewardOffer
              rewards={[trackReward().reward]}
              status={findRewardStatus(props.track, trackReward())}
              controls={props.controls}
              onClaim={() => props.controls.commands.claimTrackReward(props.track.id, trackReward().id)}
            />
          </li>
        )}
      </For>
    </ul>
  );
};
