import { type CatalogueOffer, type CataloguePage, findSingleProduct, type GroupLook, isBundle } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { CatalogueControls, OfferDescriber, WarehouseControls } from '../catalogue-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PageText } from './page-text.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import { BadgeRequest } from './badge-request.tsx';
import type { GroupChoice } from './choose-group.ts';
import { findRoomRefusal, isFull } from './find-placement-refusal.ts';
import { GroupField } from './group-field.tsx';
import { ColorRequest } from './color-request.tsx';
import { changeVariant, createRecoloring } from './create-recoloring.ts';
import styles from './offer-browser.module.css';
import { OfferCell } from './offer-cell.tsx';
import { OfferContents } from './offer-contents.tsx';
import { OfferFooter } from './offer-footer.tsx';
import { OfferPreview } from './offer-preview.tsx';
import { followShapes } from './group-by-shape.ts';
import { ShapeColors } from './shape-colors.tsx';
import { TREATMENT_LAYOUT, TreatedHorse } from './treated-horse.tsx';

const SONG_LAYOUT = 'soundmachine';
const BADGE_LAYOUT = 'badge_display';
const BARE_CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 44 : 39;
const CELL_WIDTH = 56;
const CELL_HEIGHT = 77;
const CELL_GAP = 3;

interface OfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly groupChoice?: GroupChoice;
}

const OfferTeaser = (props: Pick<OfferBrowserProps, 'page'> & Pick<CatalogueControls, 'links' | 'locateImage'>) => (
  <div class={styles['teaser']}>
    <Show
      when={props.page.layout === TREATMENT_LAYOUT}
      fallback={
        <>
          <Show when={props.page.images[1]}>
            {(image) => <img src={props.locateImage(`catalogue/${image()}.gif`)} alt="" />}
          </Show>
          <p>
            <PageText markup={props.page.texts[1]} links={props.links} />
          </p>
        </>
      }
    >
      <TreatedHorse />
    </Show>
  </div>
);

interface OfferGridProps extends Pick<OfferBrowserProps, 'controls' | 'page'> {
  readonly groupLook: GroupLook | undefined;
  readonly shapes: ReturnType<typeof followShapes>;
  readonly offer: CatalogueOffer | undefined;
  readonly describe: OfferDescriber;
  readonly paint: (offer: CatalogueOffer) => CatalogueOffer;
  readonly onChoose: (offer: CatalogueOffer) => void;
}

const carryFrom = ({ isChoosing, room, take, warehouse }: WarehouseControls, offer: CatalogueOffer): void => {
  if (!isChoosing() && !isFull(warehouse) && !findRoomRefusal(room)) take(offer, true);
};

const numberBundles = ({ offers }: CataloguePage): ReadonlyMap<number, number> =>
  new Map(offers.filter(isBundle).map(({ id }, position) => [id, position + 1]));

const OfferGrid = (props: OfferGridProps) => {
  const bundleNumbers = createMemo(() => numberBundles(props.page));
  return (
    <div class={styles['offers']} data-bare={props.controls.warehouse ? '' : undefined}>
      <Well>
        <VirtualGrid
          entries={props.shapes.cells()}
          cellWidth={props.controls.warehouse ? BARE_CELL_SIZE : CELL_WIDTH}
          cellHeight={props.controls.warehouse ? BARE_CELL_SIZE : CELL_HEIGHT}
          cellGap={props.controls.warehouse ? 0 : CELL_GAP}
        >
          {(entry) => {
            const offer = () => props.shapes.showChosen(entry());
            return (
              <OfferCell
                offer={offer()}
                description={props.describe(offer())}
                bundleNumber={bundleNumbers().get(offer().id)}
                groupLook={props.groupLook}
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

interface StagedOfferProps extends OfferBrowserProps {
  readonly offer: CatalogueOffer | undefined;
  readonly describe: OfferDescriber;
}

const StagedOffer = (props: StagedOfferProps) => (
  <Show when={props.offer} fallback={<OfferTeaser {...props.controls} page={props.page} />}>
    {(shownOffer) => (
      <OfferPreview
        offer={shownOffer()}
        description={props.describe(shownOffer())}
        contents={isBundle(shownOffer()) && <OfferContents offer={shownOffer()} describe={props.describe} />}
        controls={props.controls}
        groupLook={props.groupChoice?.group()}
        songKey={props.page.layout === SONG_LAYOUT ? findSingleProduct(shownOffer())?.variant : undefined}
        isWorn={props.page.layout === TREATMENT_LAYOUT}
        price={shownOffer().canChooseQuantity || props.controls.warehouse ? undefined : shownOffer()}
      />
    )}
  </Show>
);

const findFirstOffer = ({ chosenOfferId, layout, offers }: CataloguePage): CatalogueOffer | undefined =>
  offers.find(({ id }) => id === chosenOfferId) ?? (layout === BADGE_LAYOUT ? offers[0] : undefined);

export const OfferBrowser = (props: OfferBrowserProps) => {
  const hasBadgeChoice = () => props.page.layout === BADGE_LAYOUT;
  const [offer, setOffer] = createSignal<CatalogueOffer | undefined>(() => findFirstOffer(props.page));
  const [badgeCode, setBadgeCode] = createSignal('');
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const shapes = followShapes(props, offer);
  const recoloring = createRecoloring(props, offer);
  const stagedOffer = createMemo(() => {
    const painted = recoloring.paintedOffer();
    return painted && changeVariant(painted, badgeCode());
  });
  loadPanelArt('shop');
  return (
    <div class={styles['browser']} data-layout={props.page.layout} data-grouped={shapes.isGrouped() ? '' : undefined}>
      <StagedOffer {...props} offer={stagedOffer()} describe={describer()} />
      <OfferGrid
        page={props.page}
        groupLook={props.groupChoice?.group()}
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
      <Show when={hasBadgeChoice()}>
        <BadgeRequest controls={props.controls.badges} chosenCode={badgeCode()} onChoose={setBadgeCode} />
      </Show>
      <Show when={props.groupChoice}>{(choice) => <GroupField choice={choice()} links={props.controls.links} />}</Show>
      <Show when={!props.groupChoice || props.groupChoice.group()}>
        <OfferFooter
          page={props.page}
          offer={recoloring.paintedOffer()}
          controls={props.controls}
          groupChoice={props.groupChoice}
          badgeCode={hasBadgeChoice() ? badgeCode() : undefined}
        />
      </Show>
    </div>
  );
};
