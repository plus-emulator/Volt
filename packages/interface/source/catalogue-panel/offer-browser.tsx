import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './offer-browser.module.css';
import { OfferCell } from './offer-cell.tsx';
import { OfferPreview } from './offer-preview.tsx';
import { PurchaseBar } from './purchase-bar.tsx';
import { readPlainText } from './read-plain-text.ts';

const UNSOLD_LAYOUTS = new Set([
  'pets',
  'badge_display',
  'guild_forum',
  'guild_custom_furni',
  'recolorable_furniture',
  'roomads',
]);
const CELL_WIDTH = 56;
const CELL_HEIGHT = 76;

interface OfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export const OfferBrowser = (props: OfferBrowserProps) => {
  const [offer, setOffer] = createSignal<CatalogueOffer>();
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  return (
    <div class={styles['browser']}>
      <Show
        when={offer()}
        fallback={
          <div class={styles['teaser']}>
            <Show when={props.page.images[1]}>
              {(image) => <img src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />}
            </Show>
            <p>{readPlainText(props.page.texts[1]) || 'Choose something to see it here.'}</p>
          </div>
        }
      >
        {(shownOffer) => (
          <OfferPreview offer={shownOffer()} description={describer()(shownOffer())} controls={props.controls} />
        )}
      </Show>
      <div class={styles['offers']}>
        <VirtualGrid entries={props.page.offers} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
          {(entry) => (
            <OfferCell
              offer={entry()}
              description={describer()(entry())}
              isSelected={entry() === offer()}
              locateImage={props.controls.locateImage}
              onSelect={() => setOffer(entry())}
            />
          )}
        </VirtualGrid>
      </div>
      <Show when={offer()} keyed>
        {(chosenOffer) => (
          <Show when={!UNSOLD_LAYOUTS.has(props.page.layout)} fallback={<p>This client cannot buy this yet.</p>}>
            <PurchaseBar page={props.page} offer={chosenOffer} controls={props.controls} />
          </Show>
        )}
      </Show>
    </div>
  );
};
