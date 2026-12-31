import { type CatalogueOffer, priceOffer } from '@volt/world';
import { Show } from 'solid-js';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { QuantityField } from './quantity-field.tsx';
import styles from './quantity-row.module.css';

interface QuantityRowProps {
  readonly quantity: number;
  readonly offer: CatalogueOffer;
  readonly isDisabled: boolean;
  readonly locateImage: (path: string) => string;
  readonly onChange: (quantity: number) => void;
}

export const QuantityRow = (props: QuantityRowProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.offer.canChooseQuantity}>
      <div class={styles['row']}>
        <span class={styles['label']}>{readText('catalog.bundlewidget.quantity')}</span>
        <QuantityField quantity={props.quantity} isDisabled={props.isDisabled} onChange={props.onChange} />
        <span class={styles['label']}>{readText('catalog.bundlewidget.price')}</span>
        <strong class={styles['price']}>
          <PriceTag price={priceOffer(props.offer, props.quantity)} locateImage={props.locateImage} />
        </strong>
      </div>
    </Show>
  );
};
