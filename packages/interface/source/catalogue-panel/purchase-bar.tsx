import { type CatalogueOffer, type CataloguePage, isBundle, priceOffer } from '@volt/world';
import { type Accessor, createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FORUM_LAYOUT, type GroupChoice } from './choose-group.ts';
import { createPurchase } from './create-purchase.ts';
import { GroupField } from './group-field.tsx';
import { PurchaseFooter } from './purchase-footer.tsx';
import { type PurchaseSummary, useOfferPainter } from './purchase-question.tsx';
import { QuantityRow } from './quantity-row.tsx';
import { hasRequestField, RequestField } from './request-field.tsx';
import { ShortageCard } from './shortage-card.tsx';

interface PurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice | undefined;
}

const followRequest = (props: Pick<PurchaseBarProps, 'page' | 'groupChoice'>) => {
  const [typedRequest, setTypedRequest] = createSignal('');
  const request = () => (props.groupChoice ? String(props.groupChoice.group()?.id ?? '') : typedRequest());
  const isRequestNeeded = () => hasRequestField(props.page.layout) || props.groupChoice !== undefined;
  return { request, setTypedRequest, canStart: () => !isRequestNeeded() || request() !== '' };
};

const followSummary = (props: Pick<PurchaseBarProps, 'offer' | 'controls'>, quantity: Accessor<number>) => {
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const paintOffer = useOfferPainter(props.controls.loadFurniturePainter);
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

export const PurchaseBar = (props: PurchaseBarProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({
    pageId: props.page.id,
    offer: props.offer,
  }));
  const [quantity, setQuantity] = createSignal(1);
  const summary = followSummary(props, quantity);
  const { request, setTypedRequest, canStart } = followRequest(props);
  const isChoosing = () => purchase.stage() === 'choosing';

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
      <Show when={props.groupChoice}>{(choice) => <GroupField choice={choice()} links={props.controls.links} />}</Show>
      <Show when={!props.groupChoice || props.groupChoice.group()}>
        <PurchaseFooter
          purchase={purchase}
          notice={purchase.notice()}
          summary={summary()}
          canStart={canStart()}
          isStretched
          locateImage={props.controls.locateImage}
          onStart={() => purchase.start(quantity())}
          onConfirm={() => purchase.confirm({ quantity: quantity(), request: request() })}
        >
          <Show when={props.page.layout !== FORUM_LAYOUT}>
            <PushButton
              isDisabled={!props.offer.canGift || !canStart() || !isChoosing() || quantity() > 1}
              onPress={() =>
                props.controls.catalogue.orderGift({ pageId: props.page.id, offer: props.offer, request: request() })
              }
            >
              {readText('catalog.purchase_confirmation.gift')}
            </PushButton>
          </Show>
        </PurchaseFooter>
      </Show>
      <ShortageCard purchase={purchase} links={props.controls.links} />
    </>
  );
};
