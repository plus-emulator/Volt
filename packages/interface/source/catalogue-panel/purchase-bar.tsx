import { type CatalogueOffer, type CataloguePage, isBundle, priceOffer } from '@volt/world';
import { type Accessor, createMemo, createSignal, Show } from 'solid-js';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FORUM_LAYOUT, type GroupChoice } from './choose-group.ts';
import { followClubNeed } from './follow-club-need.ts';
import { followOfferPlacement } from './follow-offer-placement.ts';
import { createPurchase } from '../purchase/create-purchase.ts';
import { PurchaseFooter } from '../purchase/purchase-footer.tsx';
import { type PurchaseSummary, useOfferPainter } from '../purchase/purchase-question.tsx';
import { QuantityRow } from './quantity-row.tsx';
import { hasRequestField, RequestField } from './request-field.tsx';
import { ShortageCard } from '../purchase/shortage-card.tsx';

export type PurchasePage = Pick<CataloguePage, 'id' | 'layout' | 'texts'>;

interface PurchaseBarProps {
  readonly page: PurchasePage;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'catalogue' | 'club' | 'contents' | 'links' | 'locateImage' | 'purse'
  >;
  readonly groupChoice?: GroupChoice | undefined;
  readonly badgeCode?: string | undefined;
}

const followRequest = (props: Pick<PurchaseBarProps, 'page' | 'groupChoice' | 'badgeCode'>) => {
  const [typedRequest, setTypedRequest] = createSignal('');
  const chosenRequest = () => (props.groupChoice ? String(props.groupChoice.group()?.id ?? '') : props.badgeCode);
  const request = () => chosenRequest() ?? typedRequest();
  const isRequestNeeded = () => hasRequestField(props.page.layout) || chosenRequest() !== undefined;
  return { request, setTypedRequest, canStart: () => !isRequestNeeded() || request() !== '' };
};

const followSummary = (props: Pick<PurchaseBarProps, 'offer' | 'controls'>, quantity: Accessor<number>) => {
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const paintOffer = useOfferPainter(props.controls.building.loadFurniturePainter);
  const paint = createMemo(() => paintOffer(props.offer));
  const description = () => describer()(props.offer);
  return (): PurchaseSummary => ({
    ...description(),
    artName: isBundle(props.offer) && !description().iconUrl ? 'bundle' : undefined,
    quantity: quantity(),
    price: priceOffer(props.offer, quantity()),
    paint: paint(),
  });
};

const followMembership = (props: Pick<PurchaseBarProps, 'offer' | 'controls'>) => {
  const needsClub = followClubNeed(props.controls.club.club);
  return (start: () => void): void => {
    if (needsClub(props.offer)) props.controls.links.follow(CLUB_CENTER_LINK);
    else start();
  };
};

export const PurchaseBar = (props: PurchaseBarProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({ pageId: props.page.id, offer: props.offer }));
  followOfferPlacement(props, purchase);
  const [quantity, setQuantity] = createSignal(1);
  const summary = followSummary(props, quantity);
  const { request, setTypedRequest, canStart } = followRequest(props);
  const isChoosing = () => purchase.stage() === 'choosing';
  const startAsMember = followMembership(props);
  const give = (): void =>
    props.controls.catalogue.gifts.setOrder({ pageId: props.page.id, offer: props.offer, request: request() });

  return (
    <>
      <RequestField page={props.page} offer={props.offer} controls={props.controls} onChange={setTypedRequest} />
      <QuantityRow
        offer={props.offer}
        quantity={quantity()}
        isDisabled={!isChoosing()}
        locateImage={props.controls.locateImage}
        onChange={setQuantity}
      />
      <PurchaseFooter
        purchase={purchase}
        notice={purchase.notice()}
        summary={summary()}
        action={props.offer.isRental ? 'rent' : 'buy'}
        canStart={canStart()}
        isStretched
        locateImage={props.controls.locateImage}
        onStart={() => startAsMember(() => purchase.start(quantity()))}
        onConfirm={() => purchase.confirm({ quantity: quantity(), request: request() })}
      >
        <Show when={props.page.layout !== FORUM_LAYOUT}>
          <PushButton
            isDisabled={!props.offer.canGift || !canStart() || !isChoosing() || quantity() > 1}
            onPress={() => startAsMember(give)}
          >
            {readText('catalog.purchase_confirmation.gift')}
          </PushButton>
        </Show>
      </PurchaseFooter>
      <ShortageCard purchase={purchase} links={props.controls.links} />
    </>
  );
};
