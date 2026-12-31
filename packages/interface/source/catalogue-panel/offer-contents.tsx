import { type CatalogueOffer, listMainProducts } from '@volt/world';
import { For } from 'solid-js';
import type { OfferDescriber } from '../catalogue-controls.ts';
import styles from './offer-contents.module.css';

interface OfferContentsProps {
  readonly offer: CatalogueOffer;
  readonly describe: OfferDescriber;
}

export const OfferContents = (props: OfferContentsProps) => {
  const contents = () =>
    listMainProducts(props.offer).map((product) => ({
      ...props.describe({ ...props.offer, imagePath: '', productCode: product.variant, products: [product] }),
      quantity: product.quantity,
    }));
  return (
    <ul class={styles['contents']} aria-label="What you get">
      <For each={contents()}>
        {({ iconUrl, quantity, title }) => (
          <li class={styles['product']} title={title}>
            <img src={iconUrl} alt={title} />
            <span class={styles['quantity']}>{quantity > 1 ? `×${quantity}` : ''}</span>
          </li>
        )}
      </For>
    </ul>
  );
};
