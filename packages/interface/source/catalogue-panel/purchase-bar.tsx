import { type CatalogueOffer, type CataloguePage, priceOffer } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupChoice } from './choose-group.ts';
import { createPurchase } from './create-purchase.ts';
import { GroupField } from './group-field.tsx';
import { PurchaseFooter } from './purchase-footer.tsx';
import { QuantityField } from './quantity-field.tsx';
import { hasRequestField, RequestField } from './request-field.tsx';
import { ShortageCard } from './shortage-card.tsx';

interface PurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice | undefined;
  readonly successNotice?: string;
}

export const PurchaseBar = (props: PurchaseBarProps) => {
  const purchase = createPurchase(props.controls, {
    pageId: props.page.id,
    offer: props.offer,
    successNotice: props.successNotice,
  });
  const [quantity, setQuantity] = createSignal(1);
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const [typedRequest, setTypedRequest] = createSignal('');
  const { catalogue } = props.controls;
  const recipientName = followSource(catalogue, (source) => source.recipientName);
  const request = () => (props.groupChoice ? String(props.groupChoice.group()?.id ?? '') : typedRequest());
  const isRequestNeeded = () => hasRequestField(props.page.layout) || props.groupChoice !== undefined;
  const canStart = () => !isRequestNeeded() || request() !== '';
  const isChoosing = () => purchase.stage() === 'choosing';
  const orderGift = (): void => catalogue.orderGift({ pageId: props.page.id, offer: props.offer, request: request() });

  return (
    <>
      <RequestField
        layout={props.page.layout}
        offer={props.offer}
        controls={props.controls}
        onChange={setTypedRequest}
      />
      <PurchaseFooter
        purchase={purchase}
        notice={purchase.notice()}
        price={props.offer.canChooseQuantity ? priceOffer(props.offer, quantity()) : undefined}
        summary={{ ...describer()(props.offer), quantity: quantity(), price: priceOffer(props.offer, quantity()) }}
        canStart={canStart()}
        isStretched
        locateImage={props.controls.locateImage}
        onStart={() => purchase.start(quantity())}
        onConfirm={() => purchase.confirm({ quantity: quantity(), request: request() })}
      >
        <Show when={props.groupChoice}>{(choice) => <GroupField choice={choice()} />}</Show>
        <Show when={!props.groupChoice && isChoosing()}>
          <PushButton isDisabled={!props.offer.canGift || !canStart()} onPress={orderGift}>
            {recipientName() ? `Give to ${recipientName()}` : 'Buy as gift'}
          </PushButton>
        </Show>
        <Show when={props.offer.canChooseQuantity}>
          <QuantityField quantity={quantity()} isDisabled={!isChoosing()} onChange={setQuantity} />
        </Show>
      </PurchaseFooter>
      <ShortageCard purchase={purchase} />
    </>
  );
};
