import type { MarketOffer } from '@volt/world';
import { createMemo } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { FurnitureRow } from '../furniture-row/furniture-row.tsx';
import { priceInCredits } from '../price-in-credits.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './marketplace.module.css';

const ROW_HEIGHT = 48;

interface OfferListing {
  readonly describe: FurnitureDescriber;
  readonly selectedId: number | undefined;
  readonly locateImage: (path: string) => string;
  readonly onSelect: (offerId: number) => void;
}

interface MarketOffersProps extends OfferListing {
  readonly offers: readonly MarketOffer[];
}

interface OfferRowProps extends OfferListing {
  readonly offer: MarketOffer;
}

const describeCount = ({ furniture, offerCount }: MarketOffer): string =>
  furniture.editionNumber > 0 ? `Limited edition number ${furniture.editionNumber}` : `${offerCount} on sale`;

const OfferRow = (props: OfferRowProps) => {
  const description = createMemo(() => props.describe(props.offer.furniture));
  return (
    <SelectableRow
      label={`${description().title}, ${props.offer.price} credits`}
      isSelected={props.offer.id === props.selectedId}
      onSelect={() => props.onSelect(props.offer.id)}
    >
      <FurnitureRow title={description().title} iconUrl={description().iconUrl} note={describeCount(props.offer)}>
        <strong>
          <PriceTag price={priceInCredits(props.offer.price)} locateImage={props.locateImage} />
        </strong>
      </FurnitureRow>
    </SelectableRow>
  );
};

export const MarketOffers = (props: MarketOffersProps) => (
  <div class={styles['offers']}>
    <Well>
      <VirtualGrid entries={props.offers} cellHeight={ROW_HEIGHT}>
        {(offer) => (
          <OfferRow
            offer={offer()}
            describe={props.describe}
            selectedId={props.selectedId}
            locateImage={props.locateImage}
            onSelect={props.onSelect}
          />
        )}
      </VirtualGrid>
    </Well>
  </div>
);
