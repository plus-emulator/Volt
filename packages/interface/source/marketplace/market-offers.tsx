import type { MarketOffer } from '@volt/world';
import { createMemo } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './market-offers.module.css';
import { OfferImage } from './offer-image.tsx';
import rowStyles from './offer-row.module.css';
import { writeAveragePrice } from './write-average-price.ts';

export const OFFER_ROW_HEIGHT = 59;

interface OfferListing {
  readonly describe: FurnitureDescriber;
  readonly onBuy: (offer: MarketOffer) => void;
  readonly onInspect: (offerId: number) => void;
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
    <article class={rowStyles['row']}>
      <span class={rowStyles['image']}>
        <OfferImage furniture={props.offer.furniture} iconUrl={description().iconUrl} />
      </span>
      <strong class={rowStyles['name']}>{description().title}</strong>
      <span class={[rowStyles['price'], styles['price']]}>
        {readText('catalog.marketplace.offer.price_public_item.currency', {
          price: props.offer.price,
          average: writeAveragePrice(props.offer),
          currency: readText('catalog.marketplace.offer.credits'),
        })}
      </span>
      <span class={rowStyles['last']}>
        {readText('catalog.marketplace.offer_count', { count: props.offer.offerCount })}
      </span>
      <span class={styles['buttons']}>
        <PushButton label={`${readText('buy')} ${description().title}`} onPress={() => props.onBuy(props.offer)}>
          {readText('buy')}
        </PushButton>
        <PushButton
          label={`${readText('catalog.marketplace.view_more')} ${description().title}`}
          onPress={() => props.onInspect(props.offer.id)}
        >
          {readText('catalog.marketplace.view_more')}
        </PushButton>
      </span>
    </article>
  );
};

export const MarketOffers = (props: MarketOffersProps) => (
  <div class={styles['offers']}>
    <VirtualGrid entries={props.offers} cellHeight={OFFER_ROW_HEIGHT}>
      {(offer) => (
        <OfferRow offer={offer()} describe={props.describe} onBuy={props.onBuy} onInspect={props.onInspect} />
      )}
    </VirtualGrid>
  </div>
);
