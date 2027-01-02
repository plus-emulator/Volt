import { type PluginApi, VirtualGrid } from '@volt/plugin-api';
import { Errored, Loading, Show } from 'solid-js';
import slotStyles from '../slot-cell/slot-cell.module.css';
import styles from './offer-list.module.css';
import type { PickerOffer, PickerOffers } from './picker-offers.ts';

interface OfferListProps {
  readonly text: PluginApi['text'];
  readonly picker: PickerOffers;
  readonly onPick: (offer: PickerOffer) => void;
}

const CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 47 : 41;
const CELL_GAP = 3;

export const OfferList = (props: OfferListProps) => (
  <div class={styles['list']}>
    <Errored fallback={<p class={styles['note']}>{props.text('unavailable')}</p>}>
      <Loading fallback={<p class={styles['note']}>{props.text('loading')}</p>} on={props.picker.pageId()}>
        <Show when={props.picker.offers().length > 0} fallback={<p class={styles['note']}>{props.text('none')}</p>}>
          <VirtualGrid entries={props.picker.offers()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE} cellGap={CELL_GAP}>
            {(offer) => (
              <button
                class={styles['offer']}
                type="button"
                title={offer().title}
                aria-label={offer().title}
                onClick={() => props.onPick(offer())}
              >
                <img class={slotStyles['icon']} src={offer().iconUrl} alt="" loading="lazy" draggable={false} />
              </button>
            )}
          </VirtualGrid>
        </Show>
      </Loading>
    </Errored>
  </div>
);
