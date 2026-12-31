import { type CatalogueOffer, type CatalogueProduct, findSingleProduct, type GroupLook, type Price } from '@volt/world';
import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import type { CatalogueControls, OfferDescription } from '../catalogue-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { ProductStage } from '../product-stage/product-stage.tsx';
import { SongFacts } from '../song-preview/song-facts.tsx';
import { SongPreview } from '../song-preview/song-preview.tsx';
import { BotPicture } from './bot-picture.tsx';
import { findLimitedEdition, LimitedSupply } from './limited-supply.tsx';
import { OfferFacts } from './offer-facts.tsx';
import styles from './offer-preview.module.css';

interface OfferPreviewProps {
  readonly offer: CatalogueOffer;
  readonly groupLook?: GroupLook | undefined;
  readonly description: OfferDescription;
  readonly contents?: SolidElement;
  readonly songKey?: string | undefined;
  readonly price?: Price | undefined;
  readonly controls: CatalogueControls;
}

const DUCKETS = 0;

const findCurrency = ({ credits, pointsType }: Price): string => {
  if (credits > 0) return 'credits';
  return pointsType === DUCKETS ? 'duckets' : 'points';
};

const STAGED_KINDS: ReadonlySet<CatalogueProduct['kind']> = new Set(['floor', 'wall', 'pet', 'effect']);

const findStagedProduct = (offer: CatalogueOffer): CatalogueProduct | undefined => {
  const product = findSingleProduct(offer);
  return product && STAGED_KINDS.has(product.kind) ? product : undefined;
};

const OfferPicture = (props: Pick<OfferPreviewProps, 'offer' | 'description'>) => (
  <span class={styles['picture']}>
    <BotPicture offer={props.offer} view="whole" fallback={<img src={props.description.iconUrl} alt="" />} />
  </span>
);

const OfferStage = (props: OfferPreviewProps) => {
  const stagedProduct = createMemo(() => findStagedProduct(props.offer));
  return (
    <Show
      when={stagedProduct()}
      fallback={props.contents || <OfferPicture offer={props.offer} description={props.description} />}
    >
      {(product) => (
        <ProductStage
          canTurn
          product={product()}
          groupLook={props.groupLook}
          openPreview={props.controls.openPreview}
        />
      )}
    </Show>
  );
};

export const OfferPreview = (props: OfferPreviewProps) => {
  loadPanelArt('shop');
  return (
    <section
      class={styles['preview']}
      data-bundle={props.contents ? '' : undefined}
      data-unstaged={findStagedProduct(props.offer) ? undefined : ''}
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
                hasLimits={!props.controls.warehouse}
                building={props.controls.recycling.building}
              />
            </Loading>
          }
        >
          {(songKey) => <SongFacts songKey={songKey()} music={props.controls.music.music} />}
        </Show>
      </div>
      <Show when={findLimitedEdition(props.offer)}>{(edition) => <LimitedSupply edition={edition()} />}</Show>
      <Show when={props.description.badgeUrl}>
        {(badgeUrl) => (
          <span class={styles['badge']}>
            <img src={badgeUrl()} alt="" />
          </span>
        )}
      </Show>
      <Show when={props.songKey}>
        {(songKey) => <SongPreview songKey={songKey()} controls={props.controls.music} />}
      </Show>
      <Show when={props.price}>
        {(price) => (
          <strong class={styles['price']} data-currency={findCurrency(price())}>
            <PriceTag price={price()} locateImage={props.controls.locateImage} />
          </strong>
        )}
      </Show>
    </section>
  );
};
