import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import type { GroupChoice } from './choose-group.ts';
import styles from './offer-browser.module.css';
import { OfferCell } from './offer-cell.tsx';
import { OfferContents } from './offer-contents.tsx';
import { OfferFooter } from './offer-footer.tsx';
import { OfferPreview } from './offer-preview.tsx';
import { followShapes } from './group-by-shape.ts';
import { ShapeColors } from './shape-colors.tsx';

const SONG_LAYOUT = 'soundmachine';
const CELL_WIDTH = 55;
const CELL_HEIGHT = 74;

interface OfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice;
}

const OfferTeaser = (props: Pick<OfferBrowserProps, 'page'> & Pick<CatalogueControls, 'links' | 'locateImage'>) => (
  <div class={styles['teaser']}>
    <Show when={props.page.images[1]}>
      {(image) => <img src={props.locateImage(`catalogue/${image()}.gif`)} alt="" />}
    </Show>
    <p>
      <LinkedText markup={props.page.texts[1] ?? ''} links={props.links} />
    </p>
  </div>
);

export const OfferBrowser = (props: OfferBrowserProps) => {
  const [offer, setOffer] = createSignal<CatalogueOffer | undefined>(() =>
    props.page.offers.find(({ id }) => id === props.page.chosenOfferId),
  );
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const shapes = followShapes(props, offer);
  return (
    <div class={styles['browser']} data-grouped={shapes.isGrouped() ? '' : undefined}>
      <Show when={offer()} fallback={<OfferTeaser {...props.controls} page={props.page} />}>
        {(shownOffer) => (
          <OfferPreview
            offer={shownOffer()}
            description={describer()(shownOffer())}
            contents={shownOffer().products.length > 1 && <OfferContents offer={shownOffer()} describe={describer()} />}
            controls={props.controls}
            groupLook={props.groupChoice?.group()}
            songKey={props.page.layout === SONG_LAYOUT ? shownOffer().products[0]?.variant : undefined}
            price={shownOffer().canChooseQuantity || props.controls.warehouse ? undefined : shownOffer()}
          />
        )}
      </Show>
      <div class={styles['offers']}>
        <Well>
          <VirtualGrid entries={shapes.cells()} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
            {(entry) => (
              <OfferCell
                offer={shapes.showChosen(entry())}
                description={describer()(shapes.showChosen(entry()))}
                isSelected={shapes.showChosen(entry()) === offer()}
                locateImage={props.controls.locateImage}
                hasPrice={!props.controls.warehouse}
                onSelect={() => setOffer(shapes.showChosen(entry()))}
              />
            )}
          </VirtualGrid>
        </Well>
      </div>
      <Show when={shapes.isGrouped()}>
        <ShapeColors colors={shapes.shownColors()} offer={offer()} describe={describer()} onChoose={setOffer} />
      </Show>
      <OfferFooter page={props.page} offer={offer()} controls={props.controls} groupChoice={props.groupChoice} />
    </div>
  );
};
