import { type CatalogueOffer, type CataloguePage, type GiftOrder, priceOffer } from '@volt/world';
import { type Accessor, createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupChoice } from './choose-group.ts';
import { createPurchase } from './create-purchase.ts';
import { GroupField } from './group-field.tsx';
import { paintOffer } from './paint-offer.ts';
import { PurchaseFooter } from './purchase-footer.tsx';
import type { PurchaseSummary } from './purchase-question.tsx';
import { QuantityRow } from './quantity-row.tsx';
import { hasRequestField, RequestField } from './request-field.tsx';
import { ShortageCard } from './shortage-card.tsx';

interface GiftButtonProps {
  readonly catalogue: CatalogueControls['catalogue'];
  readonly order: GiftOrder;
  readonly groupChoice: GroupChoice | undefined;
  readonly canStart: boolean;
  readonly isChoosing: boolean;
}

const GiftButton = (props: GiftButtonProps) => {
  const recipientName = followSource(props.catalogue, (source) => source.recipientName);
  return (
    <Show
      when={props.groupChoice}
      fallback={
        <Show when={props.isChoosing}>
          <PushButton
            isDisabled={!props.order.offer.canGift || !props.canStart}
            onPress={() => props.catalogue.orderGift(props.order)}
          >
            {recipientName() ? `Give to ${recipientName()}` : 'Buy as gift'}
          </PushButton>
        </Show>
      }
    >
      {(choice) => <GroupField choice={choice()} />}
    </Show>
  );
};

interface PurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice | undefined;
  readonly successNotice?: string;
}

const followRequest = (props: Pick<PurchaseBarProps, 'page' | 'groupChoice'>) => {
  const [typedRequest, setTypedRequest] = createSignal('');
  const request = () => (props.groupChoice ? String(props.groupChoice.group()?.id ?? '') : typedRequest());
  const isRequestNeeded = () => hasRequestField(props.page.layout) || props.groupChoice !== undefined;
  return { request, setTypedRequest, canStart: () => !isRequestNeeded() || request() !== '' };
};

const followSummary = (props: Pick<PurchaseBarProps, 'offer' | 'controls'>, quantity: Accessor<number>) => {
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const paint = createMemo(() => paintOffer(props.controls.loadFurniturePainter, props.offer));
  return (): PurchaseSummary => ({
    ...describer()(props.offer),
    quantity: quantity(),
    price: priceOffer(props.offer, quantity()),
    paint: paint(),
  });
};

export const PurchaseBar = (props: PurchaseBarProps) => {
  const purchase = createPurchase(props.controls, {
    pageId: props.page.id,
    offer: props.offer,
    successNotice: props.successNotice,
  });
  const [quantity, setQuantity] = createSignal(1);
  const summary = followSummary(props, quantity);
  const { request, setTypedRequest, canStart } = followRequest(props);
  const isChoosing = () => purchase.stage() === 'choosing';

  return (
    <>
      <RequestField
        layout={props.page.layout}
        offer={props.offer}
        controls={props.controls}
        onChange={setTypedRequest}
      />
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
        canStart={canStart()}
        isStretched
        locateImage={props.controls.locateImage}
        onStart={() => purchase.start(quantity())}
        onConfirm={() => purchase.confirm({ quantity: quantity(), request: request() })}
      >
        <GiftButton
          catalogue={props.controls.catalogue}
          order={{ pageId: props.page.id, offer: props.offer, request: request() }}
          groupChoice={props.groupChoice}
          canStart={canStart()}
          isChoosing={isChoosing()}
        />
      </PurchaseFooter>
      <ShortageCard purchase={purchase} />
    </>
  );
};
