import {
  type CatalogueOffer,
  type CatalogueProduct,
  findSingleProduct,
  type GroupLook,
  hasNinjaEffect,
  type Price,
} from '@volt/world';
import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OfferDescription } from '../catalogue-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PriceBox } from '../price-box/price-box.tsx';
import { ProductStage } from '../product-stage/product-stage.tsx';
import { SongFacts } from '../song-preview/song-facts.tsx';
import { SongPreview } from '../song-preview/song-preview.tsx';
import { BotPicture } from './bot-picture.tsx';
import { findLimitedEdition, LimitedSupply } from './limited-supply.tsx';
import { OfferFacts } from './offer-facts.tsx';
import styles from './offer-preview.module.css';
import { TreatedHorse } from './treated-horse.tsx';

interface OfferPreviewProps {
  readonly offer: CatalogueOffer;
  readonly groupLook?: GroupLook | undefined;
  readonly description: OfferDescription;
  readonly contents?: SolidElement;
  readonly isWorn?: boolean;
  readonly songKey?: string | undefined;
  readonly price?: Price | undefined;
  readonly controls: Pick<HotelControls, 'building' | 'catalogue' | 'locateImage' | 'music'>;
  readonly onPull?: () => void;
}

const STAGED_KINDS: ReadonlySet<CatalogueProduct['kind']> = new Set(['floor', 'wall', 'pet', 'effect']);

const findStagedProduct = (offer: CatalogueOffer): CatalogueProduct | undefined => {
  const product = findSingleProduct(offer);
  return product && STAGED_KINDS.has(product.kind) ? product : undefined;
};

const OfferPicture = (props: Pick<OfferPreviewProps, 'offer' | 'description' | 'isWorn'>) => (
  <span class={styles['picture']}>
    <Show
      when={props.isWorn}
      fallback={
        <BotPicture offer={props.offer} view="whole" fallback={<img src={props.description.iconUrl} alt="" />} />
      }
    >
      <TreatedHorse offer={props.offer} />
    </Show>
  </span>
);

const OfferStage = (props: OfferPreviewProps) => {
  const stagedProduct = createMemo(() => (props.isWorn ? undefined : findStagedProduct(props.offer)));
  return (
    <Show when={stagedProduct()} fallback={props.contents || <OfferPicture {...props} />}>
      {(product) => (
        <ProductStage
          canTurn
          isRaised={Boolean(product().limitedEdition)}
          product={product()}
          groupLook={props.groupLook}
          openPreview={props.controls.catalogue.openPreview}
          onPull={props.onPull}
        />
      )}
    </Show>
  );
};

const OfferMarks = (props: Pick<OfferPreviewProps, 'offer' | 'description'>) => (
  <>
    <Show when={findLimitedEdition(props.offer)}>{(edition) => <LimitedSupply edition={edition()} />}</Show>
    <Show when={props.description.badgeUrl}>
      {(badgeUrl) => (
        <span class={styles['badge']}>
          <img src={badgeUrl()} alt="" />
        </span>
      )}
    </Show>
    <Show when={hasNinjaEffect(props.offer)}>
      <span class={styles['ninja']}>
        <ArtIcon name="ninja-stage" title="" />
      </span>
    </Show>
  </>
);

export const OfferPreview = (props: OfferPreviewProps) => {
  loadPanelArt('shop');
  return (
    <section
      class={styles['preview']}
      data-part="stage"
      data-bundle={props.contents ? '' : undefined}
      data-unstaged={findStagedProduct(props.offer) && !props.isWorn ? undefined : ''}
      data-worn={props.isWorn ? '' : undefined}
      data-limited={findLimitedEdition(props.offer) ? '' : undefined}
      aria-label={props.description.title}
    >
      <OfferStage {...props} />
      <div class={styles['description']} data-song={props.songKey ? '' : undefined}>
        <strong>{props.description.title}</strong>
        <Show
          when={props.songKey}
          fallback={
            <Loading>
              <OfferFacts
                offer={props.offer}
                text={props.description.text}
                hasLimits={!props.controls.catalogue.warehouse}
                building={props.controls.building}
              />
            </Loading>
          }
        >
          {(songKey) => <SongFacts songKey={songKey()} music={props.controls.music.music} />}
        </Show>
      </div>
      <OfferMarks offer={props.offer} description={props.description} />
      <Show when={props.songKey}>
        {(songKey) => <SongPreview songKey={songKey()} controls={props.controls.music} />}
      </Show>
      <Show when={props.price}>
        {(price) => (
          <div class={styles['price']}>
            <PriceBox price={price()} locateImage={props.controls.locateImage} />
          </div>
        )}
      </Show>
    </section>
  );
};
