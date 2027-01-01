import { type CatalogueOffer, countFreeItems, priceOffer } from '@volt/world';
import { Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { QuantityField } from '../quantity-field/quantity-field.tsx';
import styles from './quantity-row.module.css';

interface QuantityRowProps {
  readonly quantity: number;
  readonly offer: CatalogueOffer;
  readonly isDisabled: boolean;
  readonly locateImage: (path: string) => string;
  readonly onChange: (quantity: number) => void;
}

export const QuantityRow = (props: QuantityRowProps) => {
  loadPanelArt('reward-pictures');
  const readText = useWindowTexts();
  const freeItems = () => countFreeItems(props.quantity);
  return (
    <Show when={props.offer.canChooseQuantity}>
      <div class={styles['row']}>
        <span class={styles['label']}>{readText('catalog.bundlewidget.quantity')}</span>
        <Show when={freeItems() > 0}>
          <span class={styles['free']}>{readText('shop.bonus.items.count', { amount: String(freeItems()) })}</span>
        </Show>
        <QuantityField quantity={props.quantity} isDisabled={props.isDisabled} onChange={props.onChange} />
        <span class={styles['label']}>{readText('catalog.bundlewidget.price')}</span>
        <strong class={styles['price']}>
          <PriceTag
            price={priceOffer(props.offer, props.quantity)}
            fullPrice={
              freeItems() > 0
                ? { credits: props.offer.credits * props.quantity, points: props.offer.points * props.quantity }
                : undefined
            }
            locateImage={props.locateImage}
          />
        </strong>
      </div>
    </Show>
  );
};
