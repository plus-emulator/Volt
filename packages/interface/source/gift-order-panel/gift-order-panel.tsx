import type { GiftOrder, WrappingOptions } from '@volt/world';
import { createMemo, Loading, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { PurchaseQuestion, useOfferPainter } from '../catalogue-panel/purchase-question.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { createGift, type Gift } from './create-gift.ts';
import { GiftCard } from './gift-card.tsx';
import styles from './gift-order-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';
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
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const paintOffer = useOfferPainter(props.controls.loadFurniturePainter);
  const paint = createMemo(() => paintOffer(props.order.offer));
  return (
    <>
      <PurchaseAlert notice={props.gift.confirmation.notice()} onClose={props.gift.confirmation.cancel} />
      <ShortageCard purchase={props.gift} links={props.controls.links} />
      <span class={styles['cancel']}>
        <LinkButton onPress={() => props.controls.catalogue.orderGift(undefined)}>
          {readText('catalog.gift_wrapping.cancel')}
        </LinkButton>
      </span>
      <span class={styles['give']}>
        <PushButton isMainAction isDisabled={props.gift.recipientName().trim() === ''} onPress={props.gift.ask}>
          {readText('catalog.gift_wrapping.give_gift')}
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
  const readText = useWindowTexts();
  const gift = createGift(props);
  const { confirmation, recipientName, wrapping } = gift;
  return (
    <div class={styles['form']}>
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <div class={styles['name']}>
          <TextField
            type="text"
            label={readText('catalog.gift_wrapping_new.name_hint')}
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
  const readText = useWindowTexts();
  const options = followSource(catalogue, ({ wrappingOptions }) => wrappingOptions);
  loadPanelArt('furniture');
  onSettled(() => {
    if (!catalogue.wrappingOptions) requestWrappings();
  });
  return (
    <Panel
      title={readText('catalog.gift_wrapping.title')}
      rules={{ size: [342, 482], place: 'center', margins: [35, 6, 7], dragArea: 'window' }}
      onClose={() => catalogue.orderGift(undefined)}
    >
      <Show when={options()} fallback={readText('generic.loading')}>
        {(loadedOptions) => <GiftForm {...props} options={loadedOptions()} />}
      </Show>
    </Panel>
  );
};
