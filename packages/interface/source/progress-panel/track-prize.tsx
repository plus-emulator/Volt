import { findRewardStatus, type RewardTrack, type TrackReward } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardImage } from '../reward-image/reward-image.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './track-prizes.module.css';

interface TrackPrizeProps {
  readonly track: RewardTrack;
  readonly reward: TrackReward;
  readonly place: number;
  readonly controls: ProgressControls;
  readonly onUpgrade: () => void;
}

const countReward = ({ reward }: TrackReward): number => ('amount' in reward ? reward.amount : 1);

const findTooltipKey = (track: RewardTrack, reward: TrackReward, isLocked: boolean): WindowTextKey => {
  if (reward.isClaimed) return 'reward_track.rewards.reward_tooltip.claimed';
  if (isLocked) return 'reward_track.rewards.reward_tooltip.premium';
  return track.points >= reward.requiredPoints
    ? 'reward_track.rewards.reward_tooltip.claim'
    : 'reward_track.rewards.reward_tooltip.not_enough_points';
};

export const TrackPrize = (props: TrackPrizeProps) => {
  const text = useWindowTexts();
  const describe = createMemo(() => props.controls.loadRewardDescriber([props.reward.reward]));
  const claim = createConfirmation('');
  const isLocked = () => props.reward.isPremium && !props.track.hasPremium;
  const press = (): void => {
    if (props.reward.isClaimed) return;
    if (isLocked()) props.onUpgrade();
    else if (findRewardStatus(props.track, props.reward) === 'ready') {
      claim.send(() => props.controls.commands.claimTrackReward(props.track.id, props.reward.id));
    }
  };
  return (
    <li
      class={[styles['prize'], props.reward.isPremium && styles['premiumPrize']]}
      style={{ '--place': props.place }}
      data-is-reached={props.track.points >= props.reward.requiredPoints ? '' : undefined}
    >
      <button
        class={styles['cell']}
        type="button"
        title={text(findTooltipKey(props.track, props.reward, isLocked()))}
        disabled={claim.stage() === 'waiting'}
        onClick={press}
      >
        <Show
          when={props.reward.reward.kind === 'habbicon' && props.reward.reward.habbiconId}
          fallback={<RewardImage reward={props.reward.reward} describe={describe()} isSmall />}
        >
          {(id) => <HabbiconImage habbiconId={id()} />}
        </Show>
        <Show when={countReward(props.reward) > 1}>
          <span class={styles['quantity']}>{countReward(props.reward)}</span>
        </Show>
      </button>
      <Show when={isLocked()}>
        <span class={styles['locked']} />
      </Show>
      <Show when={props.reward.isClaimed}>
        <span class={styles['claimed']} />
      </Show>
    </li>
  );
};
