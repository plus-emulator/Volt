import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PriceBox } from '../price-box/price-box.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { findMetalColor, findTrophy, groupByMetal, type Metal, METALS } from './group-by-metal.ts';
import offerStyles from './offer-browser.module.css';
import { PageText } from '../page-text/page-text.tsx';
import { PurchaseBar } from './purchase-bar.tsx';
import { useOfferPainter } from '../purchase/purchase-question.tsx';
import styles from './trophies-page.module.css';

export const TROPHIES_LAYOUT = 'trophies';

interface TrophiesPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'catalogue' | 'club' | 'contents' | 'links' | 'locateImage' | 'purse'
  >;
}

interface TrophyStageProps {
  readonly offer: CatalogueOffer;
  readonly controls: Pick<HotelControls, 'announcements' | 'building' | 'catalogue' | 'locateImage'>;
  readonly canTurn: boolean;
  readonly onTurn: (step: number) => void;
}

const TrophyStage = (props: TrophyStageProps) => {
  const offer = createMemo(() => props.offer);
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const paintOffer = useOfferPainter(props.controls.building.loadFurniturePainter);
  const image = createMemo(() => paintOffer(offer())?.());
  return (
    <section class={styles['stage']} aria-label={describer()(offer()).title}>
      <Loading>
        <PaintedImage image={image()} />
      </Loading>
      <div class={styles['price']}>
        <PriceBox price={offer()} locateImage={props.controls.locateImage} />
      </div>
      <Show when={props.canTurn}>
        <div class={styles['models']}>
          <PushButton label="Previous trophy" onPress={() => props.onTurn(-1)}>
            <ArtIcon name="arrow-left" title="←" />
          </PushButton>
          <PushButton label="Next trophy" onPress={() => props.onTurn(1)}>
            <ArtIcon name="arrow-right" title="→" />
          </PushButton>
        </div>
      </Show>
    </section>
  );
};

export const TrophiesPage = (props: TrophiesPageProps) => {
  const [position, setPosition] = createSignal(0);
  const [metal, setMetal] = createSignal<Metal>(METALS[0]);
  const models = createMemo(() => groupByMetal(props.page.offers));
  const offer = createMemo(() => findTrophy(models()[position()], metal()));
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const turn = (step: number): void => {
    setPosition((current) => (current + step + models().length) % models().length);
  };
  const metals = () =>
    METALS.flatMap((known) => {
      const cast = findTrophy(models()[position()], known);
      return cast ? [{ hexCode: findMetalColor(known), name: describer()(cast).title }] : [];
    });
  const chooseMetal = (hexCode: string): void => {
    setMetal((current) => METALS.find((known) => findMetalColor(known) === hexCode) ?? current);
  };
  return (
    <div class={styles['trophies']}>
      <p class={styles['description']}>
        <PageText markup={props.page.texts[0]} links={props.controls.links} />
      </p>
      <Show when={offer()}>
        {(shown) => (
          <>
            <TrophyStage offer={shown()} controls={props.controls} canTurn={models().length > 1} onTurn={turn} />
            <div class={[offerStyles['colors'], styles['metals']]}>
              <ColorChoice
                look="swatch"
                options={metals()}
                chosenCode={findMetalColor(metal())}
                onChoose={chooseMetal}
              />
            </div>
            <PurchaseBar page={props.page} offer={shown()} controls={props.controls} />
          </>
        )}
      </Show>
    </div>
  );
};
