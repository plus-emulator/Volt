import { type PluginApi, PushButton } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { describeWeight } from '../describe-weight.ts';
import type { BucketEntry, FishBucket } from '../fish-bucket.ts';
import type { FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import { PriceList } from '../price-list/price-list.tsx';
import styles from './fish-card.module.css';

interface FishCardProps {
  readonly entry: BucketEntry;
  readonly bucket: FishBucket;
  readonly hotel: PluginApi;
  readonly painter: FishPainter;
}

const FishFacts = (props: FishCardProps) => {
  const { describeCurrency, text } = props.hotel;
  const price = () => props.entry.fish.price;
  return (
    <>
      <strong class={styles['name']} title={props.entry.fish.name}>
        {props.entry.fish.name}
      </strong>
      <span>{text('bucket.best', { weight: describeWeight(props.entry.bestGrams) })}</span>
      <Show when={price().amount > 0} fallback={<span>{text('bucket.no_price')}</span>}>
        <span class={styles['sale']}>
          <PriceList prices={[price()]} describeCurrency={describeCurrency} />
          <PushButton
            isDisabled={props.bucket.isSelling() || props.entry.count === 0}
            onPress={() => void props.bucket.sell(props.entry.fish)}
          >
            {text('bucket.sell')}
          </PushButton>
        </span>
      </Show>
    </>
  );
};

export const FishCard = (props: FishCardProps) => {
  const { text } = props.hotel;
  return (
    <article class={styles['card']} data-rarity={props.entry.fish.rarity}>
      <div class={styles['picture']}>
        <FishPicture look={props.entry.fish} painter={props.painter} isShadow={!props.entry.isKnown} />
        <Show when={props.entry.isKnown}>
          <strong class={styles['count']}>×{props.entry.count.toLocaleString()}</strong>
        </Show>
      </div>
      <Show
        when={props.entry.isKnown}
        fallback={
          <>
            <strong>{text('bucket.unknown')}</strong>
            <span>{text(`rarity.${props.entry.fish.rarity}`)}</span>
          </>
        }
      >
        <FishFacts {...props} />
      </Show>
    </article>
  );
};
