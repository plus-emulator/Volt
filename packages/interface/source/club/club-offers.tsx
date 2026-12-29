import type { CataloguePage, ClubOffer } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchase } from '../catalogue-panel/create-purchase.ts';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './club-page.module.css';

interface ClubOfferCardProps {
  readonly page: CataloguePage;
  readonly offer: ClubOffer;
  readonly controls: CatalogueControls;
}

const SUCCESS_NOTICE = 'Welcome to the club.';

const describeLength = ({ extraDays, months }: ClubOffer): string =>
  [months > 0 && `${months} ${months === 1 ? 'month' : 'months'}`, extraDays > 0 && `${extraDays} days`]
    .filter(Boolean)
    .join(' and ');

export const ClubOfferCard = (props: ClubOfferCardProps) => {
  const purchase = createPurchase(props.controls, {
    pageId: props.page.id,
    offer: props.offer,
    successNotice: SUCCESS_NOTICE,
  });
  const orderGift = (): void =>
    props.controls.catalogue.orderGift({ pageId: props.page.id, offer: props.offer, request: '' });
  return (
    <article class={styles['card']} aria-label={describeLength(props.offer)}>
      <h3 class={styles['length']}>{describeLength(props.offer)}</h3>
      <strong class={styles['amount']}>
        <PriceTag price={props.offer} locateImage={props.controls.locateImage} />
      </strong>
      <div class={styles['buy']}>
        <Show when={props.offer.canGift && purchase.stage() === 'choosing'}>
          <PushButton onPress={orderGift}>Buy as gift</PushButton>
        </Show>
        <ConfirmationButtons
          title="Buy"
          confirmation={purchase}
          onStart={() => purchase.start(1)}
          onConfirm={() => purchase.confirm({ quantity: 1, request: '' })}
        />
      </div>
      <output class={styles['notice']}>{purchase.notice()}</output>
      <ShortageCard purchase={purchase} />
    </article>
  );
};
