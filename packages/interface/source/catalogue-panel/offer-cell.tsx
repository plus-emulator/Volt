import type { CatalogueOffer } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OfferDescription } from '../catalogue-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import styles from './offer-cell.module.css';

interface OfferCellProps {
  readonly offer: CatalogueOffer;
  readonly description: OfferDescription;
  readonly isSelected: boolean;
  readonly hasPrice: boolean;
  readonly locateImage: (path: string) => string;
  readonly onSelect: () => void;
}

export const OfferCell = (props: OfferCellProps) => (
  <IconCell
    title={props.description.title}
    label={props.description.title}
    iconUrl={props.description.iconUrl}
    isSelected={props.isSelected}
    onSelect={props.onSelect}
  >
    <Show when={props.offer.clubLevel > 0}>
      <span class={styles['club']}>
        <ArtIcon name="club" title="Club" />
      </span>
    </Show>
    <Show when={props.offer.products.length === 1 && (props.offer.products[0]?.quantity ?? 1) > 1}>
      <span class={styles['count']}>×{props.offer.products[0]?.quantity}</span>
    </Show>
    <Show when={props.hasPrice}>
      <span class={styles['price']}>
        <PriceTag price={props.offer} locateImage={props.locateImage} />
      </span>
    </Show>
  </IconCell>
);
