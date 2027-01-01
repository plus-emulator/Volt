import { LookButton, type Reward, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { Price } from '../generated/messages.ts';
import styles from './pass-offer.module.css';

interface PassOfferProps {
  readonly title: string;
  readonly look: 'plain' | 'thick';
  readonly price: Price;
  readonly describe: RewardDescriber;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

export const PassOffer = (props: PassOfferProps) => {
  const reward = (): Reward => ({ kind: 'currency', pointsType: props.price.currency, amount: props.price.amount });
  return (
    <div class={styles['offer']}>
      <Show when={props.look} keyed>
        {(look) => (
          <LookButton look={look} isMainAction={look === 'thick'} isDisabled={props.isDisabled} onPress={props.onPress}>
            {props.title}
          </LookButton>
        )}
      </Show>
      <span class={styles['price']} title={props.describe(reward()).title}>
        <RewardImage reward={reward()} describe={props.describe} isSmall />
        {props.price.amount.toLocaleString()}
      </span>
    </div>
  );
};
