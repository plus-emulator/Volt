import type { Price } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { OngoingPurchase } from './create-purchase.ts';
import { PurchaseConfirmation } from './purchase-confirmation.tsx';
import styles from './purchase-footer.module.css';

interface PurchaseFooterProps {
  readonly purchase: OngoingPurchase;
  readonly notice: string;
  readonly price: Price;
  readonly canStart: boolean;
  readonly children: SolidElement;
  readonly locateImage: (path: string) => string;
  readonly onStart: () => void;
  readonly onConfirm: () => void;
}

export const PurchaseFooter = (props: PurchaseFooterProps) => (
  <footer>
    <output class={styles['notice']}>{props.notice}</output>
    <div class={styles['purchase']}>
      {props.children}
      <strong class={styles['price']}>
        <PriceTag price={props.price} locateImage={props.locateImage} />
      </strong>
      <Show
        when={props.purchase.stage() === 'choosing'}
        fallback={
          <PurchaseConfirmation
            isBuying={props.purchase.stage() === 'buying'}
            onCancel={props.purchase.cancel}
            onConfirm={props.onConfirm}
          />
        }
      >
        <PushButton isDisabled={!props.canStart} onPress={props.onStart}>
          Buy
        </PushButton>
      </Show>
    </div>
  </footer>
);
