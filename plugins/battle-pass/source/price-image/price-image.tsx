import { type Reward, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import type { Price } from '../generated/messages.ts';
import styles from './price-image.module.css';

interface PriceImageProps {
  readonly price: Price;
  readonly describe: RewardDescriber;
}

export const PriceImage = (props: PriceImageProps) => {
  const reward = (): Reward => ({
    kind: 'currency',
    pointsType: props.price.currency,
    amount: props.price.amount,
  });
  return (
    <span class={styles['price']}>
      {props.price.amount.toLocaleString()}
      <RewardImage reward={reward()} describe={props.describe} isSmall />
    </span>
  );
};
