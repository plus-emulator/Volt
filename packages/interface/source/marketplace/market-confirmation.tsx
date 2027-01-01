import { Portal } from '@solidjs/web';
import type { MarketOffer } from '@volt/world';
import type { OfferDescription } from '../catalogue-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { OfferImage } from './offer-image.tsx';
import styles from './market-confirmation.module.css';
import marketStyles from './marketplace.module.css';
import { writeAveragePrice } from './write-average-price.ts';

const CONFIRMATION_RULES: WindowRules = { size: [279, 'auto'], place: 'center' };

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
    <Portal>
      <Panel title={readText('catalog.marketplace.confirm_title')} rules={CONFIRMATION_RULES} onClose={props.onClose}>
        <div class={styles['offer']}>
          <span class={marketStyles['picture']}>
            <OfferImage furniture={props.offer.furniture} iconUrl={props.description.iconUrl} />
          </span>
          <strong class={styles['name']}>{props.description.title}</strong>
          <em class={styles['question']}>{readText('catalog.marketplace.confirm_header')}</em>
          <span>{readText('catalog.marketplace.confirm_price', { price: props.offer.price })}</span>
          <span>
            {readText('catalog.marketplace.offer_details.average_price', {
              days: props.averageDays,
              average: writeAveragePrice(props.offer),
            })}
          </span>
          <span>{readText('catalog.marketplace.offer_details.offer_count', { count: props.offer.offerCount })}</span>
          <div class={styles['commands']}>
            <PushButton onPress={props.onConfirm}>{readText('buy')}</PushButton>
            <PushButton onPress={props.onClose}>{readText('generic.cancel')}</PushButton>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
