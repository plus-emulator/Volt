import type { Price } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import type { Confirmation } from '../create-confirmation.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './purchase-footer.module.css';
import { PurchaseQuestion, type PurchaseSummary } from './purchase-question.tsx';

interface PurchaseFooterProps {
  readonly purchase: Pick<Confirmation, 'stage' | 'cancel'>;
  readonly title?: string;
  readonly notice: string;
  readonly price?: Price | undefined;
  readonly summary?: PurchaseSummary;
  readonly canStart: boolean;
  readonly isStretched?: boolean;
  readonly children?: SolidElement;
  readonly locateImage: (path: string) => string;
  readonly onStart: () => void;
  readonly onConfirm: () => void;
}

export const PurchaseFooter = (props: PurchaseFooterProps) => (
  <footer>
    <output class={styles['notice']}>{props.notice}</output>
    <div class={styles['purchase']} data-stretched={props.isStretched ? '' : undefined}>
      {props.children}
      <Show when={props.price}>
        {(price) => (
          <strong class={styles['price']}>
            <PriceTag price={price()} locateImage={props.locateImage} />
          </strong>
        )}
      </Show>
      <PushButton
        isMainAction
        isDisabled={!props.canStart || props.purchase.stage() !== 'choosing'}
        onPress={props.onStart}
      >
        {props.title ?? 'Buy'}
      </PushButton>
    </div>
    <Show when={props.purchase.stage() !== 'choosing'}>
      <PurchaseQuestion
        purchase={props.purchase}
        summary={props.summary ?? { price: props.price }}
        locateImage={props.locateImage}
        onConfirm={props.onConfirm}
      />
    </Show>
  </footer>
);
