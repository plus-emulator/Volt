import { type CatalogueOffer, type CataloguePage, findSingleProduct, isBundle } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls, OfferDescriber, WarehouseControls } from '../catalogue-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PageText } from './page-text.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import type { GroupChoice } from './choose-group.ts';
import { findRoomRefusal, isFull } from './find-placement-refusal.ts';
import { GroupField } from './group-field.tsx';
import { ColorRequest } from './color-request.tsx';
import { createRecoloring } from './create-recoloring.ts';
import styles from './offer-browser.module.css';
import { OfferCell } from './offer-cell.tsx';
import { OfferContents } from './offer-contents.tsx';
import { OfferFooter } from './offer-footer.tsx';
import { OfferPreview } from './offer-preview.tsx';
import { followShapes } from './group-by-shape.ts';
import { ShapeColors } from './shape-colors.tsx';

const SONG_LAYOUT = 'soundmachine';
const BARE_CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 44 : 39;
const CELL_WIDTH = 56;
const CELL_HEIGHT = 65;
const DOUBLE_PRICE_CELL_HEIGHT = 77;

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
      <PageText markup={props.page.texts[1]} links={props.links} />
    </p>
  </div>
);

interface OfferGridProps extends Pick<OfferBrowserProps, 'controls'> {
  readonly shapes: ReturnType<typeof followShapes>;
  readonly offer: CatalogueOffer | undefined;
  readonly describe: OfferDescriber;
  readonly paint: (offer: CatalogueOffer) => CatalogueOffer;
  readonly onChoose: (offer: CatalogueOffer) => void;
}

const carryFrom = ({ isChoosing, room, take, warehouse }: WarehouseControls, offer: CatalogueOffer): void => {
  if (!isChoosing() && !isFull(warehouse) && !findRoomRefusal(room)) take(offer, true);
};

const OfferGrid = (props: OfferGridProps) => {
  const hasDoublePrice = createMemo(() =>
    props.shapes.cells().some(({ credits, points }) => credits > 0 && points > 0),
  );
  const cellHeight = () => {
    if (props.controls.warehouse) return BARE_CELL_SIZE;
    return hasDoublePrice() ? DOUBLE_PRICE_CELL_HEIGHT : CELL_HEIGHT;
  };
  return (
    <div class={styles['offers']} data-bare={props.controls.warehouse ? '' : undefined}>
      <Well>
        <VirtualGrid
          entries={props.shapes.cells()}
          cellWidth={props.controls.warehouse ? BARE_CELL_SIZE : CELL_WIDTH}
          cellHeight={cellHeight()}
        >
          {(entry) => {
            const offer = () => props.shapes.showChosen(entry());
            return (
              <OfferCell
                offer={offer()}
                description={props.describe(offer())}
                isSelected={offer() === props.offer}
                locateImage={props.controls.locateImage}
                hasPrice={!props.controls.warehouse}
                onSelect={() => props.onChoose(offer())}
                onPull={
                  props.controls.warehouse &&
                  (() => {
                    props.onChoose(offer());
                    if (props.controls.warehouse) carryFrom(props.controls.warehouse, props.paint(offer()));
                  })
                }
              />
            );
          }}
        </VirtualGrid>
      </Well>
    </div>
  );
};

export const OfferBrowser = (props: OfferBrowserProps) => {
  const [offer, setOffer] = createSignal<CatalogueOffer | undefined>(() =>
    props.page.offers.find(({ id }) => id === props.page.chosenOfferId),
  );
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const shapes = followShapes(props, offer);
  const recoloring = createRecoloring(props, offer);
  loadPanelArt('shop');
  return (
    <div class={styles['browser']} data-layout={props.page.layout} data-grouped={shapes.isGrouped() ? '' : undefined}>
      <Show when={recoloring.paintedOffer()} fallback={<OfferTeaser {...props.controls} page={props.page} />}>
        {(shownOffer) => (
          <OfferPreview
            offer={shownOffer()}
            description={describer()(shownOffer())}
            contents={isBundle(shownOffer()) && <OfferContents offer={shownOffer()} describe={describer()} />}
            controls={props.controls}
            groupLook={props.groupChoice?.group()}
            songKey={props.page.layout === SONG_LAYOUT ? findSingleProduct(shownOffer())?.variant : undefined}
            price={shownOffer().canChooseQuantity || props.controls.warehouse ? undefined : shownOffer()}
          />
        )}
      </Show>
      <OfferGrid
        shapes={shapes}
        offer={offer()}
        describe={describer()}
        controls={props.controls}
        paint={recoloring.paint}
        onChoose={setOffer}
      />
      <Show when={recoloring.product()}>
        {(product) => <ColorRequest product={product()} controls={props.controls} onChange={recoloring.chooseColor} />}
      </Show>
      <Show when={shapes.isGrouped()}>
        <ShapeColors colors={shapes.shownColors()} offer={offer()} describe={describer()} onChoose={setOffer} />
      </Show>
      <Show when={props.groupChoice}>{(choice) => <GroupField choice={choice()} links={props.controls.links} />}</Show>
      <Show when={!props.groupChoice || props.groupChoice.group()}>
        <OfferFooter
          page={props.page}
          offer={recoloring.paintedOffer()}
          controls={props.controls}
          groupChoice={props.groupChoice}
        />
      </Show>
    </div>
  );
};
