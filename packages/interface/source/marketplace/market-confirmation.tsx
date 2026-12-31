import type { MarketOffer } from '@volt/world';
import type { OfferDescription } from '../catalogue-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './market-confirmation.module.css';

const NO_AVERAGE = ' - ';

interface MarketConfirmationProps {
  readonly offer: MarketOffer;
  readonly description: OfferDescription;
  readonly averageDays: number;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const MarketConfirmation = (props: MarketConfirmationProps) => {
  const readText = useWindowTexts();
  return (
    <ModalCard
      title={readText('catalog.marketplace.confirm_title')}
      look="choice"
      field={() => (
        <div class={styles['offer']}>
          <span class={styles['picture']}>
            <img src={props.description.iconUrl} alt="" />
          </span>
          <strong class={styles['name']}>{props.description.title}</strong>
          <em class={styles['question']}>{readText('catalog.marketplace.confirm_header')}</em>
          <span>{readText('catalog.marketplace.confirm_price', { price: props.offer.price })}</span>
          <span>
            {readText('catalog.marketplace.offer_details.average_price', {
              days: props.averageDays,
              average: props.offer.averagePrice || NO_AVERAGE,
            })}
          </span>
          <span>{readText('catalog.marketplace.offer_details.offer_count', { count: props.offer.offerCount })}</span>
        </div>
      )}
      onClose={props.onClose}
    >
      {(close) => (
        <>
          <PushButton onPress={props.onConfirm}>{readText('buy')}</PushButton>
          <PushButton onPress={close}>{readText('generic.cancel')}</PushButton>
        </>
      )}
    </ModalCard>
  );
};
