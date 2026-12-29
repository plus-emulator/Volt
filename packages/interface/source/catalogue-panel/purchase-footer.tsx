import type { Price } from '@volt/world';
import type { Element as SolidElement } from 'solid-js';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import type { Confirmation } from '../create-confirmation.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import styles from './purchase-footer.module.css';

interface PurchaseFooterProps {
  readonly purchase: Pick<Confirmation, 'stage' | 'cancel'>;
  readonly title?: string;
  readonly notice: string;
  readonly price: Price;
  readonly canStart: boolean;
  readonly children?: SolidElement;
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
      <ConfirmationButtons
        title={props.title ?? 'Buy'}
        confirmation={props.purchase}
        canStart={props.canStart}
        onStart={props.onStart}
        onConfirm={props.onConfirm}
      />
    </div>
  </footer>
);
