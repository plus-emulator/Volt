import { type PluginApi, PushButton, VirtualGrid } from '@volt/plugin-api';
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

const CARD_WIDTH = 124;
const CARD_HEIGHT = 184;

export const BucketPanel = (props: BucketPanelProps) => {
  const { describeCurrency, text } = props.hotel;
  const { entries, isSelling, sell } = props.bucket;
  const knownCount = (): number => entries().filter(({ isKnown }) => isKnown).length;
  const fishCount = (): number => entries().reduce((sum, { count }) => sum + count, 0);
  const prices = () => sumPrices(entries());

  return (
    <div class={styles['bucket']}>
      <dl class={styles['facts']}>
        <div>
          <dt>{text('bucket.species')}</dt>
          <dd>
            {knownCount()}/{entries().length}
          </dd>
        </div>
        <div>
          <dt>{text('bucket.fish')}</dt>
          <dd>{fishCount().toLocaleString()}</dd>
        </div>
        <div>
          <dt>{text('bucket.worth')}</dt>
          <dd>
            <PriceList prices={prices()} describeCurrency={describeCurrency} />
          </dd>
        </div>
        <PushButton isDisabled={isSelling() || prices().length === 0} onPress={() => void sell(undefined)}>
          {text('bucket.sell_all')}
        </PushButton>
      </dl>
      <Show when={knownCount() === 0}>
        <div>{text(entries().length === 0 ? 'bucket.empty' : 'bucket.tip')}</div>
      </Show>
      <div class={styles['fish']}>
        <VirtualGrid entries={entries()} cellWidth={CARD_WIDTH} cellHeight={CARD_HEIGHT}>
          {(entry) => <FishCard {...props} entry={entry()} />}
        </VirtualGrid>
      </div>
    </div>
  );
};
