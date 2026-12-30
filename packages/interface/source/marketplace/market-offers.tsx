import type { MarketOffer } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { LimitedMark } from '../limited-mark/limited-mark.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './market-offers.module.css';
import rowStyles from './offer-row.module.css';

export const OFFER_ROW_HEIGHT = 59;
const NO_AVERAGE = ' - ';

interface OfferListing {
  readonly describe: FurnitureDescriber;
  readonly selectedId: number | undefined;
  readonly onSelect: (offerId: number) => void;
}

interface MarketOffersProps extends OfferListing {
  readonly offers: readonly MarketOffer[];
}

interface OfferRowProps extends OfferListing {
  readonly offer: MarketOffer;
}

const OfferRow = (props: OfferRowProps) => {
  const readText = useWindowTexts();
  const description = createMemo(() => props.describe(props.offer.furniture));
  return (
    <article
      class={[rowStyles['row'], styles['row']]}
      aria-current={props.offer.id === props.selectedId ? 'true' : undefined}
    >
      <span class={rowStyles['image']}>
        <Show when={description().iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" loading="lazy" />}</Show>
        <Show when={props.offer.furniture.editionNumber > 0}>
          <LimitedMark serialNumber={props.offer.furniture.editionNumber} />
        </Show>
      </span>
      <strong class={rowStyles['name']}>{description().title}</strong>
      <span class={rowStyles['price']}>
        {readText('catalog.marketplace.offer.price_public_item.currency', {
          price: props.offer.price,
          average: props.offer.averagePrice || NO_AVERAGE,
          currency: readText('catalog.marketplace.offer.credits'),
        })}
      </span>
      <span class={rowStyles['last']}>
        {readText('catalog.marketplace.offer_count', { count: props.offer.offerCount })}
      </span>
      <span class={styles['buy']}>
        <PushButton label={`${readText('buy')} ${description().title}`} onPress={() => props.onSelect(props.offer.id)}>
          {readText('buy')}
        </PushButton>
      </span>
    </article>
  );
};

export const MarketOffers = (props: MarketOffersProps) => (
  <div class={styles['offers']}>
    <VirtualGrid entries={props.offers} cellHeight={OFFER_ROW_HEIGHT}>
      {(offer) => (
        <OfferRow offer={offer()} describe={props.describe} selectedId={props.selectedId} onSelect={props.onSelect} />
      )}
    </VirtualGrid>
  </div>
);
