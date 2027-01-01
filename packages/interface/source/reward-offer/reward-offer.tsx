import type { Reward } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { countReward } from '../count-reward.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardImage } from '../reward-image/reward-image.tsx';
import styles from './reward-offer.module.css';

interface RewardOfferProps {
  readonly reward: Reward;
  readonly controls: Pick<ProgressControls, 'loadRewardDescriber'>;
}

export const RewardOffer = (props: RewardOfferProps) => {
  const describe = createMemo(() => props.controls.loadRewardDescriber([props.reward]));
  return (
    <span class={styles['reward']}>
      <Show when={countReward(props.reward) > 1}>{countReward(props.reward).toLocaleString()}</Show>
      <RewardImage reward={props.reward} describe={describe()} isSmall />
    </span>
  );
};
