import type { GiftOrder, WrappingOptions } from '@volt/world';
import { createMemo, createSignal, Loading, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { isPurchaseOut } from '../catalogue-panel/create-purchase.ts';
import { createShortage } from '../catalogue-panel/create-shortage.ts';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { PurchaseQuestion, useOfferPainter } from '../catalogue-panel/purchase-question.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { createGift, type Gift } from './create-gift.ts';
import { GiftMessage } from './gift-message.tsx';
import styles from './gift-order-panel.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { RecipientField } from './recipient-field.tsx';
import { WrappingFields } from './wrapping-fields.tsx';
import { WrappingPicture } from './wrapping-picture.tsx';

interface GiftOrderPanelProps {
  readonly order: GiftOrder;
  readonly controls: Pick<
    HotelControls,
    'building' | 'catalogue' | 'friends' | 'links' | 'locateImage' | 'player' | 'purse'
  >;
}

interface GiftFormProps extends GiftOrderPanelProps {
  readonly options: WrappingOptions;
}

const GiftOrderCommands = (props: GiftFormProps & { readonly gift: Gift }) => {
  const readText = useWindowTexts();
  return (
    <>
      <PurchaseAlert
        title={props.gift.isRecipientUnknown() ? readText('catalog.gift_wrapping.receiver_not_found.title') : undefined}
        notice={props.gift.confirmation.notice()}
        onClose={props.gift.confirmation.cancel}
      />
      <ShortageCard purchase={props.gift} links={props.controls.links} />
      <span class={styles['cancel']}>
        <LinkButton onPress={() => props.controls.catalogue.gifts.setOrder(undefined)}>
          {readText('catalog.gift_wrapping.cancel')}
        </LinkButton>
      </span>
      <span class={styles['give']}>
        <PushButton isDisabled={props.gift.recipientName().trim() === '' || isPurchaseOut()} onPress={props.gift.give}>
          {readText('catalog.gift_wrapping.give_gift')}
        </PushButton>
      </span>
    </>
  );
};

const GiftForm = (props: GiftFormProps) => {
  const gift = createGift(props);
  let messageField: HTMLTextAreaElement | undefined;
  const { confirmation, recipientName, wrapping } = gift;
  return (
    <div class={styles['form']}>
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <div class={styles['name']}>
          <RecipientField
            friends={props.controls.friends.friends}
            name={recipientName()}
            onInput={gift.setRecipientName}
            onChoose={(name) => {
              gift.setRecipientName(name);
              messageField?.focus();
            }}
          />
          <ArtIcon name="pen" title="" />
        </div>
        <GiftMessage
          gift={gift}
          player={props.controls.player}
          setMessageField={(field) => {
            messageField = field;
          }}
        />
        <div class={styles['picture']}>
          <Loading>
            <WrappingPicture
              wrapping={wrapping()}
              loadFurniturePainter={props.controls.building.loadFurniturePainter}
            />
          </Loading>
        </div>
        <WrappingFields
          wrapping={wrapping()}
          options={props.options}
          locateImage={props.controls.locateImage}
          loadShapeFinder={props.controls.catalogue.loadShapeFinder}
          onChange={gift.setWrapping}
        />
      </fieldset>
      <GiftOrderCommands {...props} gift={gift} />
    </div>
  );
};

const GiftQuestion = (props: GiftOrderPanelProps & { readonly onConfirm: () => void }) => {
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const paintOffer = useOfferPainter(props.controls.building.loadFurniturePainter);
  const paint = createMemo(() => paintOffer(props.order.offer));
  const shortage = createShortage(props.controls.purse);
  return (
    <>
      <PurchaseQuestion
        isGift
        purchase={{ stage: () => 'confirming', cancel: () => props.controls.catalogue.gifts.setOrder(undefined) }}
        summary={{ ...describer()(props.order.offer), price: props.order.offer, paint: paint() }}
        locateImage={props.controls.locateImage}
        onConfirm={() => {
          if (shortage.canPay(props.order.offer)) props.onConfirm();
        }}
      />
      <ShortageCard purchase={shortage} links={props.controls.links} />
    </>
  );
};

const GiftWindow = (props: GiftOrderPanelProps) => {
  const { catalogue, commands } = props.controls.catalogue;
  const readText = useWindowTexts();
  const options = followSource(catalogue, ({ wrappingOptions }) => wrappingOptions);
  loadPanelArt('alert', 'furniture', 'furniture-warnings', 'recolor');
  onSettled(() => {
    if (!catalogue.wrappingOptions) commands.requestWrappings();
  });
  return (
    <Panel
      title={readText('catalog.gift_wrapping.title')}
      rules={{ size: [342, 482], place: 'center', margins: [35, 6, 7], dragArea: 'window' }}
      onClose={() => props.controls.catalogue.gifts.setOrder(undefined)}
    >
      <Show when={options()} fallback={readText('generic.loading')}>
        {(loadedOptions) => <GiftForm {...props} options={loadedOptions()} />}
      </Show>
    </Panel>
  );
};

export const GiftOrderPanel = (props: GiftOrderPanelProps) => {
  const [isConfirmed, setConfirmed] = createSignal(false);
  return (
    <Show when={isConfirmed()} fallback={<GiftQuestion {...props} onConfirm={() => setConfirmed(true)} />}>
      <GiftWindow {...props} />
    </Show>
  );
};
