import type { Reward } from '@volt/world';
import { Show } from 'solid-js';
import type { RewardDescriber } from '../load-reward-describer.ts';
import styles from './reward-image.module.css';

interface RewardImageProps {
  readonly reward: Reward;
  readonly describe: RewardDescriber;
  readonly isSmall?: boolean;
}

export const RewardImage = (props: RewardImageProps) => (
  <Show when={props.describe(props.reward).iconUrl} fallback={props.describe(props.reward).title}>
    {(iconUrl) => (
      <img
        class={[styles['image'], styles[props.isSmall ? 'small' : props.reward.kind]]}
        src={iconUrl()}
        alt=""
        title={props.describe(props.reward).title}
        decoding="async"
      />
    )}
  </Show>
);
