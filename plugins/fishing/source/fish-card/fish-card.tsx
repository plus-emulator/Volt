import { LookButton, type PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { describeWeight } from '../describe-weight.ts';
import type { BucketEntry, FishBucket } from '../fish-bucket.ts';
import type { FishFrame, FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import gameLook from '../game-look/game-look.module.css';
import { PriceList } from '../price-list/price-list.tsx';
import styles from './fish-card.module.css';

interface FishCardProps {
  readonly entry: BucketEntry;
  readonly bucket: FishBucket;
  readonly hotel: PluginApi;
  readonly painter: FishPainter;
}

const CARD_FRAME: FishFrame = { size: 60, drawnScale: 3 };

const FishFacts = (props: FishCardProps) => {
  const { describeCurrency, text } = props.hotel;
  const price = () => props.entry.fish.price;
  return (
    <>
      <strong class={styles['name']} title={props.entry.fish.name}>
        {props.entry.fish.name}
      </strong>
      <span class={styles['line']}>{text('bucket.best', { weight: describeWeight(props.entry.bestGrams) })}</span>
      <Show
        when={price().amount > 0}
        fallback={<span class={[styles['sale'], styles['line']]}>{text('bucket.no_price')}</span>}
      >
        <span class={styles['sale']}>
          <span class={styles['each']} title={text('bucket.each')}>
            <PriceList prices={[price()]} describeCurrency={describeCurrency} />
          </span>
          <LookButton
            look="plain"
            isDisabled={props.bucket.isSelling() || props.entry.count === 0}
            onPress={() => void props.bucket.sell(props.entry.fish)}
          >
            {text('bucket.sell')}
          </LookButton>
        </span>
      </Show>
    </>
  );
};

export const FishCard = (props: FishCardProps) => {
  const { text } = props.hotel;
  return (
    <article
      class={[styles['card'], gameLook['rarity']]}
      data-rarity={props.entry.fish.rarity}
      data-unknown={props.entry.isKnown ? undefined : ''}
      data-empty={props.entry.count === 0 ? '' : undefined}
    >
      <div class={styles['picture']}>
        <FishPicture
          look={props.entry.fish}
          painter={props.painter}
          frame={CARD_FRAME}
          isShadow={!props.entry.isKnown}
        />
        <Show when={props.entry.isKnown}>
          <strong class={[styles['count'], gameLook['outlined']]}>×{props.entry.count.toLocaleString()}</strong>
        </Show>
      </div>
      <Show
        when={props.entry.isKnown}
        fallback={
          <>
            <strong>{text('bucket.unknown')}</strong>
            <span class={styles['line']}>{text(`rarity.${props.entry.fish.rarity}`)}</span>
          </>
        }
      >
        <FishFacts {...props} />
      </Show>
    </article>
  );
};
