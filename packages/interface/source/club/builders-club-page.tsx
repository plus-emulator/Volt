import type { CataloguePage } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PurchaseBar } from '../catalogue-panel/purchase-bar.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import styles from './club-page.module.css';

interface BuildersClubPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

const DURATION = /(\d+)_(days|months)$/;
const FURNITURE_COUNT = /(\d+)furnis$/;
const SUCCESS_NOTICE = 'Bought. You can build with it at once.';

const nameOffer = (productCode: string): string => {
  const [, length, unit] = DURATION.exec(productCode) ?? [];
  if (length) return `${length} ${unit} of Builders Club`;
  const [, furnitureCount] = FURNITURE_COUNT.exec(productCode) ?? [];
  return furnitureCount ? `Place ${furnitureCount} more pieces of furniture` : productCode;
};

export const BuildersClubPage = (props: BuildersClubPageProps) => {
  const [selectedId, setSelectedId] = createSignal<number>();
  const selectedOffer = () => props.page.offers.find(({ id }) => id === selectedId());
  return (
    <div class={styles['club']}>
      <Show when={props.page.layout === 'builders_club_addons'}>
        <span>You can buy these while you are in Builders Club.</span>
      </Show>
      <ul class={styles['offers']}>
        <For each={props.page.offers}>
          {(offer) => (
            <li>
              <SelectableRow
                label={nameOffer(offer.productCode)}
                isSelected={offer.id === selectedId()}
                onSelect={() => setSelectedId(offer.id)}
              >
                <span class={styles['offer']}>
                  <strong>{nameOffer(offer.productCode)}</strong>
                  <strong class={styles['price']}>
                    <PriceTag price={offer} locateImage={props.controls.locateImage} />
                  </strong>
                </span>
              </SelectableRow>
            </li>
          )}
        </For>
      </ul>
      <Show when={selectedOffer()} keyed>
        {(offer) => (
          <PurchaseBar page={props.page} offer={offer} controls={props.controls} successNotice={SUCCESS_NOTICE} />
        )}
      </Show>
    </div>
  );
};
