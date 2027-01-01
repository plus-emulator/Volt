import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { createPurchase, type OngoingPurchase } from '../catalogue-panel/create-purchase.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';

interface ClubOfferCardProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly title: string;
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage' | 'purse'>;
  readonly isDisabled?: boolean;
  readonly question: (purchase: OngoingPurchase, onConfirm: () => void) => SolidElement;
  readonly children: SolidElement;
}

export const ClubOfferCard = (props: ClubOfferCardProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({
    pageId: props.page.id,
    offer: props.offer,
  }));
  const orderGift = (): void =>
    props.controls.catalogue.gifts.setOrder({ pageId: props.page.id, offer: props.offer, request: '' });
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
        <Show when={props.offer.canGift}>
          <PushButton isDisabled={props.isDisabled === true} onPress={orderGift}>
            {readText('catalog.purchase_confirmation.gift')}
          </PushButton>
        </Show>
        <PushButton
          isMainAction
          isDisabled={props.isDisabled === true || purchase.stage() !== 'choosing'}
          onPress={() => purchase.start(1)}
        >
          {readText('catalog.club.button.buy')}
        </PushButton>
      </div>
      <PurchaseAlert notice={purchase.notice()} onClose={purchase.cancel} />
      <ShortageCard purchase={purchase} links={props.controls.links} />
      <Show when={purchase.stage() !== 'choosing'}>
        {props.question(purchase, () => purchase.confirm({ quantity: 1, request: '' }))}
      </Show>
    </article>
  );
};
