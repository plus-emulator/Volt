import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { createPurchase } from '../catalogue-panel/create-purchase.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';

interface ClubOfferCardProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly title: string;
  readonly controls: CatalogueControls;
  readonly isDisabled?: boolean;
  readonly children: SolidElement;
}

export const ClubOfferCard = (props: ClubOfferCardProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({
    pageId: props.page.id,
    offer: props.offer,
  }));
  const orderGift = (): void =>
    props.controls.catalogue.orderGift({ pageId: props.page.id, offer: props.offer, request: '' });
  return (
    <article class={styles['card']} aria-label={props.title}>
      <h3 class={styles['length']}>
        {props.children}
        {props.title}
      </h3>
      <strong class={styles['amount']}>
        <PriceTag price={props.offer} locateImage={props.controls.locateImage} />
      </strong>
      <div class={styles['buy']}>
        <Show when={props.offer.canGift && purchase.stage() === 'choosing'}>
          <PushButton isDisabled={props.isDisabled === true} onPress={orderGift}>
            {readText('catalog.purchase_confirmation.gift')}
          </PushButton>
        </Show>
        <ConfirmationButtons
          title={readText('catalog.club.button.buy')}
          confirmation={purchase}
          canStart={!props.isDisabled}
          onStart={() => purchase.start(1)}
          onConfirm={() => purchase.confirm({ quantity: 1, request: '' })}
        />
      </div>
      <PurchaseAlert notice={purchase.notice()} onClose={purchase.cancel} />
      <ShortageCard purchase={purchase} links={props.controls.links} />
    </article>
  );
};
