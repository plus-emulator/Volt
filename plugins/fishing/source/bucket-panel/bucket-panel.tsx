import { LookButton, type PluginApi, VirtualGrid } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { type FishBucket, sumPrices } from '../fish-bucket.ts';
import { FishCard } from '../fish-card/fish-card.tsx';
import type { FishPainter } from '../fish-painter.ts';
import { PriceList } from '../price-list/price-list.tsx';
import styles from './bucket-panel.module.css';

interface BucketPanelProps {
  readonly bucket: FishBucket;
  readonly hotel: PluginApi;
  readonly painter: FishPainter;
}

const CARD = matchMedia('(pointer: coarse)').matches ? { width: 118, height: 166 } : { width: 120, height: 146 };

export const BucketPanel = (props: BucketPanelProps) => {
  const { describeCurrency, text } = props.hotel;
  const { entries, isSelling, sell } = props.bucket;
  const knownCount = (): number => entries().filter(({ isKnown }) => isKnown).length;
  const fishCount = (): number => entries().reduce((sum, { count }) => sum + count, 0);
  const prices = () => sumPrices(entries());

  return (
    <div class={styles['bucket']}>
      <dl class={styles['facts']}>
        <div class={styles['fact']}>
          <dt>{text('bucket.species')}</dt>
          <dd>
            {knownCount()}/{entries().length}
          </dd>
        </div>
        <div class={styles['fact']}>
          <dt>{text('bucket.fish')}</dt>
          <dd>{fishCount().toLocaleString()}</dd>
        </div>
        <div class={styles['fact']}>
          <dt>{text('bucket.worth')}</dt>
          <dd>
            <Show when={prices().length > 0} fallback="-">
              <span class={styles['worth']}>
                <PriceList prices={prices()} describeCurrency={describeCurrency} />
              </span>
            </Show>
          </dd>
        </div>
        <LookButton
          look="thick"
          isMainAction
          isDisabled={isSelling() || prices().length === 0}
          onPress={() => void sell(undefined)}
        >
          {text('bucket.sell_all')}
        </LookButton>
      </dl>
      <div class={styles['fish']}>
        <VirtualGrid entries={entries()} cellWidth={CARD.width} cellHeight={CARD.height}>
          {(entry) => <FishCard {...props} entry={entry()} />}
        </VirtualGrid>
      </div>
      <Show when={knownCount() === 0}>
        <div class={styles['note']}>{text(entries().length === 0 ? 'bucket.empty' : 'bucket.tip')}</div>
      </Show>
    </div>
  );
};
