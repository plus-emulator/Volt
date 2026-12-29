import { type GiftOrder, LONGEST_GIFT_MESSAGE, type WrappingOptions } from '@volt/world';
import { createMemo, Loading, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { createGift } from './create-gift.ts';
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

const GiftForm = (props: GiftFormProps) => {
  const gift = createGift(props);
  const { confirmation, message, recipientName, wrapping } = gift;
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  return (
    <>
      <strong>{describer()(props.order.offer).title}</strong>
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <TextField
          type="text"
          label="Who gets it?"
          longestText={LONGEST_NAME}
          text={recipientName()}
          onInput={gift.setRecipientName}
        />
        <textarea
          class={styles['message']}
          aria-label="Message"
          placeholder="Write a message"
          rows="4"
          maxlength={LONGEST_GIFT_MESSAGE}
          value={message()}
          onInput={(event) => gift.setMessage(event.currentTarget.value)}
        />
        <div class={styles['picture']}>
          <Loading>
            <WrappingPicture wrapping={wrapping()} loadFurniturePainter={props.controls.loadFurniturePainter} />
          </Loading>
        </div>
        <WrappingFields wrapping={wrapping()} options={props.options} onChange={gift.setWrapping} />
      </fieldset>
      <output>
        {confirmation.stage() === 'choosing' ? confirmation.notice() : `Send this to ${recipientName()}?`}
      </output>
      <footer class={styles['purchase']}>
        <strong>
          <PriceTag price={gift.price()} locateImage={props.controls.locateImage} />
        </strong>
        <ConfirmationButtons
          title="Give"
          confirmation={confirmation}
          canStart={recipientName().trim() !== ''}
          onStart={gift.ask}
          onConfirm={gift.give}
        />
      </footer>
    </>
  );
};

export const GiftOrderPanel = (props: GiftOrderPanelProps) => {
  const { catalogue, requestWrappings } = props.controls;
  const options = followSource(catalogue, ({ wrappingOptions }) => wrappingOptions);
  onSettled(() => {
    if (!catalogue.wrappingOptions) requestWrappings();
  });
  return (
    <Panel title="Wrap a gift" onClose={() => catalogue.orderGift(undefined)}>
      <PanelBody>
        <Show when={options()} fallback="Loading…">
          {(loadedOptions) => <GiftForm {...props} options={loadedOptions()} />}
        </Show>
      </PanelBody>
    </Panel>
  );
};
