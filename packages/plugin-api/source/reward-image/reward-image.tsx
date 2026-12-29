import type { Reward, RewardDescriber } from '../reward.ts';
import styles from './reward-image.module.css';

interface RewardImageProps {
  readonly reward: Reward;
  readonly describe: RewardDescriber;
  readonly isSmall?: boolean;
}

export const RewardImage = (props: RewardImageProps) => (
  <img
    class={[styles['image'], styles[props.isSmall ? 'small' : props.reward.kind]]}
    src={props.describe(props.reward).iconUrl}
    alt=""
    title={props.describe(props.reward).title}
    decoding="async"
  />
);
