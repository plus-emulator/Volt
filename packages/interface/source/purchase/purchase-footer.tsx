import type { Price } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PurchaseAlert } from './purchase-alert.tsx';
import styles from './purchase-footer.module.css';
import {
  type PurchaseAction,
  PurchaseQuestion,
  type PurchaseQuestionProps,
  type PurchaseSummary,
} from './purchase-question.tsx';

interface PurchaseFooterProps {
  readonly purchase: PurchaseQuestionProps['purchase'];
  readonly notice: string;
  readonly price?: Price | undefined;
  readonly summary?: PurchaseSummary;
  readonly canStart: boolean;
  readonly action?: PurchaseAction;
  readonly isStretched?: boolean;
  readonly children?: SolidElement;
  readonly locateImage: (path: string) => string;
  readonly onStart: () => void;
  readonly onConfirm: () => void;
}

export const PurchaseFooter = (props: PurchaseFooterProps) => {
  const readText = useWindowTexts();
  return (
    <footer>
      <PurchaseAlert notice={props.notice} onClose={props.purchase.cancel} />
      <div class={styles['purchase']} data-part="purchase" data-stretched={props.isStretched ? '' : undefined}>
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
          {readText(`catalog.purchase_confirmation.${props.action ?? 'buy'}`)}
        </PushButton>
      </div>
      <Show when={props.purchase.stage() !== 'choosing'}>
        <PurchaseQuestion
          purchase={props.purchase}
          summary={props.summary ?? { price: props.price }}
          action={props.action ?? 'buy'}
          locateImage={props.locateImage}
          onConfirm={props.onConfirm}
        />
      </Show>
    </footer>
  );
};
