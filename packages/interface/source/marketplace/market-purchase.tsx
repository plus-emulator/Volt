import type { MarketOffer, MarketPurchaseRefusal } from '@volt/world';
import { onCleanup } from 'solid-js';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { describeShortage } from '../describe-shortage.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { priceInCredits } from '../price-in-credits.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { MarketHistory } from './market-history.tsx';
import styles from './marketplace.module.css';

interface MarketPurchaseProps {
  readonly offer: MarketOffer;
  readonly title: string;
  readonly controls: MarketplaceControls;
  readonly onSettle: (notice: string) => void;
}

const BOUGHT_NOTICE = 'Bought. You find it in your inventory.';
const SILENCE_NOTICE = 'The marketplace did not answer.';
const REFUSAL_NOTICES: Readonly<Record<MarketPurchaseRefusal, string>> = {
  gone: 'This offer is gone.',
  replaced: 'This offer has changed. Look at the new price.',
  credits: 'You do not have enough credits.',
  refused: 'You cannot buy this offer.',
};

export const MarketPurchase = (props: MarketPurchaseProps) => {
  const { commands, marketplace, purse } = props.controls;
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const price = () => priceInCredits(props.offer.price);
  onCleanup(
    marketplace.subscribe((change) => {
      if (
        change.kind !== 'purchaseAnswered' ||
        change.offerId !== props.offer.id ||
        confirmation.stage() !== 'waiting'
      ) {
        return;
      }
      confirmation.settle('');
      props.onSettle(change.refusal ? REFUSAL_NOTICES[change.refusal] : BOUGHT_NOTICE);
    }),
  );
  return (
    <section class={styles['details']} aria-label={props.title}>
      <div class={styles['purchase']}>
        <strong class={styles['title']}>{props.title}</strong>
        <strong>
          <PriceTag price={price()} locateImage={props.controls.locateImage} />
        </strong>
        <ConfirmationButtons
          title="Buy"
          confirmation={confirmation}
          onStart={() => confirmation.ask(describeShortage(purse, price()))}
          onConfirm={() => confirmation.send(() => commands.buy(props.offer.id))}
        />
      </div>
      <output>{confirmation.notice()}</output>
      <MarketHistory furniture={props.offer.furniture} controls={props.controls} />
    </section>
  );
};
