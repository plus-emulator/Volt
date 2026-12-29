import { type CatalogueOffer, type CataloguePage, priceOffer } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupChoice } from './choose-group.ts';
import { createPurchase } from './create-purchase.ts';
import { GroupField } from './group-field.tsx';
import { PurchaseFooter } from './purchase-footer.tsx';
import { QuantityField } from './quantity-field.tsx';
import { hasRequestField, RequestField } from './request-field.tsx';

interface PurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly groupChoice: GroupChoice | undefined;
}

export const PurchaseBar = (props: PurchaseBarProps) => {
  const purchase = createPurchase(props.controls, { pageId: props.page.id, offer: props.offer });
  const [chosenQuantity, setQuantity] = createSignal(1);
  const [typedRequest, setTypedRequest] = createSignal('');
  const { catalogue } = props.controls;
  const recipientName = followSource(catalogue, (source) => source.recipientName);
  const quantity = () => (recipientName() ? 1 : chosenQuantity());
  const isGiftRefused = () => recipientName() !== '' && !props.offer.canGift;
  const request = () => (props.groupChoice ? String(props.groupChoice.group()?.id ?? '') : typedRequest());
  const isRequestNeeded = () => hasRequestField(props.page.layout) || props.groupChoice !== undefined;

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
        notice={isGiftRefused() ? 'This cannot be given as a gift.' : purchase.notice()}
        price={priceOffer(props.offer, quantity())}
        canStart={(!isRequestNeeded() || request() !== '') && !isGiftRefused()}
        locateImage={props.controls.locateImage}
        onStart={() => purchase.start(quantity())}
        onConfirm={() => purchase.confirm({ quantity: quantity(), request: request() })}
      >
        <Show when={props.groupChoice}>{(choice) => <GroupField choice={choice()} />}</Show>
        <Show when={recipientName()}>
          {(name) => (
            <PushButton label={`Buy for yourself instead of ${name()}`} onPress={() => catalogue.chooseRecipient('')}>
              A gift for {name()} ×
            </PushButton>
          )}
        </Show>
        <Show when={props.offer.canChooseQuantity && !recipientName()}>
          <QuantityField quantity={quantity()} isDisabled={purchase.stage() !== 'choosing'} onChange={setQuantity} />
        </Show>
      </PurchaseFooter>
    </>
  );
};
