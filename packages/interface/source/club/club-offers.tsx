import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { createPurchase, type OngoingPurchase } from '../purchase/create-purchase.ts';
import { PurchaseAlert } from '../purchase/purchase-alert.tsx';
import { ShortageCard } from '../purchase/shortage-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';

interface ClubOfferCardProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly title: string;
  readonly price: SolidElement;
  readonly buyTextKey: 'buy' | 'catalog.club.button.buy';
  readonly controls: Pick<HotelControls, 'announcements' | 'catalogue' | 'links' | 'purse'>;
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
      <strong class={styles['amount']}>{props.price}</strong>
      <div class={styles['buy']}>
        <Show when={props.offer.canGift}>
          <LookButton look="thick" isMainAction isDisabled={props.isDisabled === true} onPress={orderGift}>
            {readText('catalog.purchase_confirmation.gift')}
          </LookButton>
        </Show>
        <LookButton
          look="thick"
          isMainAction
          isDisabled={props.isDisabled === true || purchase.stage() !== 'choosing'}
          onPress={() => purchase.start(1)}
        >
          {readText(props.buyTextKey)}
        </LookButton>
      </div>
      <PurchaseAlert notice={purchase.notice()} onClose={purchase.cancel} />
      <ShortageCard purchase={purchase} links={props.controls.links} />
      <Show when={purchase.stage() !== 'choosing'}>
        {props.question(purchase, () => purchase.confirm({ quantity: 1, request: '' }))}
      </Show>
    </article>
  );
};
