import type { CatalogueOffer, CatalogueProduct, GroupLook, Price } from '@volt/world';
import { createMemo, type Element as SolidElement, For, Show } from 'solid-js';
import type { CatalogueControls, OfferDescription } from '../catalogue-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { ProductStage } from '../product-stage/product-stage.tsx';
import { SongPreview } from '../song-preview/song-preview.tsx';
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

const STAGED_KINDS: ReadonlySet<CatalogueProduct['kind']> = new Set(['floor', 'wall', 'bot', 'pet', 'effect']);

export const OfferPreview = (props: OfferPreviewProps) => {
  const stagedProduct = createMemo(() => {
    const [product, ...otherProducts] = props.offer.products;
    return product && otherProducts.length === 0 && STAGED_KINDS.has(product.kind) ? product : undefined;
  });
  return (
    <section class={styles['preview']} aria-label={props.description.title}>
      <Show
        when={stagedProduct()}
        fallback={props.contents || <img class={styles['picture']} src={props.description.iconUrl} alt="" />}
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
      <div class={styles['description']}>
        <strong>{props.description.title}</strong>
        <Show when={props.songKey}>
          {(songKey) => <SongPreview songKey={songKey()} controls={props.controls.music} />}
        </Show>
        <For each={props.offer.products}>
          {({ limitedEdition }) => (
            <Show when={limitedEdition}>
              {(edition) => (
                <span>
                  {edition().remaining} of {edition().size} left
                </span>
              )}
            </Show>
          )}
        </For>
      </div>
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
