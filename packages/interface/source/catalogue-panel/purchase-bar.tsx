import { type CatalogueOffer, type CataloguePage, MOST_PER_PURCHASE, priceOffer } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { createPurchase } from './create-purchase.ts';
import styles from './purchase-bar.module.css';
import { PurchaseFooter } from './purchase-footer.tsx';

interface PurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

const INSCRIBED_LAYOUT = 'trophies';

const readQuantity = (text: string): number => Math.min(MOST_PER_PURCHASE, Math.max(1, Math.trunc(Number(text)) || 1));

export const PurchaseBar = (props: PurchaseBarProps) => {
  const purchase = createPurchase(props.controls, { pageId: props.page.id, offer: props.offer });
  const [quantity, setQuantity] = createSignal(1);
  const [inscription, setInscription] = createSignal('');
  const isInscribed = () => props.page.layout === INSCRIBED_LAYOUT;

  return (
    <PurchaseFooter
      purchase={purchase}
      notice={purchase.notice()}
      price={priceOffer(props.offer, quantity())}
      canStart={!isInscribed() || inscription().trim() !== ''}
      locateImage={props.controls.locateImage}
      onStart={() => purchase.start(quantity())}
      onConfirm={() => purchase.confirm({ quantity: quantity(), request: inscription() })}
    >
      <Show when={isInscribed()}>
        <TextField type="text" label="Inscription" onInput={setInscription} />
      </Show>
      <Show when={props.offer.canChooseQuantity}>
        <input
          class={styles['quantity']}
          type="number"
          min="1"
          max={MOST_PER_PURCHASE}
          value={quantity()}
          disabled={purchase.stage() !== 'choosing'}
          aria-label="Quantity"
          onInput={(event) => setQuantity(readQuantity(event.currentTarget.value))}
        />
      </Show>
    </PurchaseFooter>
  );
};
