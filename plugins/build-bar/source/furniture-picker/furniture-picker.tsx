import type { PluginApi, WarehouseFurniture } from '@volt/plugin-api';
import { onCleanup, onSettled } from 'solid-js';
import type { SlotDescriber } from '../slot-describer.ts';
import styles from './furniture-picker.module.css';
import { OfferList } from './offer-list.tsx';
import { PageSelect } from './page-select.tsx';
import { createPickerOffers, type PickerOffer } from './picker-offers.ts';

interface FurniturePickerProps {
  readonly hotel: PluginApi;
  readonly describe: SlotDescriber;
  readonly onPick: (furniture: WarehouseFurniture) => void;
}

export const FurniturePicker = (props: FurniturePickerProps) => {
  const { notices, text, warehouse } = props.hotel;
  const picker = createPickerOffers(props.hotel, props.describe);
  let field: HTMLInputElement | undefined;
  let isClosed = false;
  onSettled(() => field?.focus({ preventScroll: true }));
  onCleanup(() => {
    isClosed = true;
  });

  const pick = async ({ offerId, pageId }: PickerOffer): Promise<void> => {
    const offers = await warehouse.loadPageFurniture(pageId).catch(() => []);
    const furniture = offers.find((offer) => offer.offerId === offerId);
    if (isClosed) return;
    if (furniture) props.onPick(furniture);
    else notices.show(text('unavailable'));
  };

  return (
    <>
      <div class={styles['find']}>
        <input
          ref={(element) => {
            field = element;
          }}
          class={styles['field']}
          type="search"
          autocomplete="off"
          placeholder={text('search')}
          aria-label={text('search')}
          value={picker.typed()}
          onInput={({ currentTarget }) => picker.setTyped(currentTarget.value)}
        />
        <PageSelect label={text('pick')} picker={picker} />
      </div>
      <OfferList text={text} picker={picker} onPick={(offer) => void pick(offer)} />
    </>
  );
};
