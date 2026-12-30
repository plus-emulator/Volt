import type { GiftOrder, WrappingOptions } from '@volt/world';
import { createMemo, Loading, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { paintOffer } from '../catalogue-panel/paint-offer.ts';
import { PurchaseQuestion } from '../catalogue-panel/purchase-question.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { createGift, type Gift } from './create-gift.ts';
import { GiftCard } from './gift-card.tsx';
import styles from './gift-order-panel.module.css';
import { WrappingFields } from './wrapping-fields.tsx';
import { WrappingPicture } from './wrapping-picture.tsx';

const LONGEST_NAME = 125;

interface GiftOrderPanelProps {
  readonly order: GiftOrder;
  readonly controls: CatalogueControls;
}

interface GiftFormProps extends GiftOrderPanelProps {
  readonly options: WrappingOptions;
}

const GiftCommands = (props: GiftFormProps & { readonly gift: Gift }) => {
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const paint = createMemo(() => paintOffer(props.controls.loadFurniturePainter, props.order.offer));
  return (
    <>
      <output class={styles['notice']}>{props.gift.confirmation.notice()}</output>
      <span class={styles['cancel']}>
        <LinkButton onPress={() => props.controls.catalogue.orderGift(undefined)}>Cancel</LinkButton>
      </span>
      <span class={styles['give']}>
        <PushButton isMainAction isDisabled={props.gift.recipientName().trim() === ''} onPress={props.gift.ask}>
          Give this gift
        </PushButton>
      </span>
      <Show when={props.gift.confirmation.stage() !== 'choosing'}>
        <PurchaseQuestion
          purchase={props.gift.confirmation}
          summary={{
            ...describer()(props.order.offer),
            price: props.gift.price(),
            paint: paint(),
          }}
          locateImage={props.controls.locateImage}
          onConfirm={props.gift.give}
        />
      </Show>
    </>
  );
};

const GiftForm = (props: GiftFormProps) => {
  const gift = createGift(props);
  const { confirmation, recipientName, wrapping } = gift;
  return (
    <div class={styles['form']}>
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <div class={styles['name']}>
          <TextField
            type="text"
            label="Name of the receiver"
            longestText={LONGEST_NAME}
            text={recipientName()}
            onInput={gift.setRecipientName}
          />
          <ArtIcon name="pen" title="" />
        </div>
        <GiftCard gift={gift} player={props.controls.player} />
        <div class={styles['picture']}>
          <Loading>
            <WrappingPicture wrapping={wrapping()} loadFurniturePainter={props.controls.loadFurniturePainter} />
          </Loading>
        </div>
        <WrappingFields
          wrapping={wrapping()}
          options={props.options}
          locateImage={props.controls.locateImage}
          loadShapeFinder={props.controls.loadShapeFinder}
          onChange={gift.setWrapping}
        />
      </fieldset>
      <GiftCommands {...props} gift={gift} />
    </div>
  );
};

export const GiftOrderPanel = (props: GiftOrderPanelProps) => {
  const { catalogue, requestWrappings } = props.controls;
  const options = followSource(catalogue, ({ wrappingOptions }) => wrappingOptions);
  loadPanelArt('furniture');
  onSettled(() => {
    if (!catalogue.wrappingOptions) requestWrappings();
  });
  return (
    <Panel
      title="Customize your gift"
      rules={{ place: 'center', dragArea: 'window' }}
      onClose={() => catalogue.orderGift(undefined)}
    >
      <Show when={options()} fallback="Loading…">
        {(loadedOptions) => <GiftForm {...props} options={loadedOptions()} />}
      </Show>
    </Panel>
  );
};
