import type { CatalogueOffer, CatalogueProduct, GroupLook } from '@volt/world';
import { createEffect, createMemo, For, onCleanup, Show } from 'solid-js';
import type { CatalogueControls, OfferDescription, ProductPreview } from '../catalogue-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './offer-preview.module.css';

interface OfferPreviewProps {
  readonly offer: CatalogueOffer;
  readonly groupLook?: GroupLook | undefined;
  readonly description: OfferDescription;
  readonly controls: CatalogueControls;
}

interface ProductStageProps {
  readonly product: CatalogueProduct;
  readonly groupLook: GroupLook | undefined;
  readonly controls: CatalogueControls;
}

const STAGED_KINDS: ReadonlySet<CatalogueProduct['kind']> = new Set(['floor', 'wall', 'bot', 'pet', 'effect']);

const ProductStage = (props: ProductStageProps) => {
  let preview: ProductPreview | undefined;
  createEffect(
    () => ({ product: props.product, groupLook: props.groupLook }),
    ({ groupLook, product }) => preview?.show(product, groupLook),
  );
  onCleanup(() => preview?.close());
  return (
    <>
      <div
        ref={(stage) => {
          preview = props.controls.openPreview(stage);
        }}
        class={styles['stage']}
      />
      <Show when={props.product.kind !== 'wall'}>
        <div class={styles['commands']}>
          <PushButton onPress={() => preview?.turn()}>Rotate</PushButton>
        </div>
      </Show>
    </>
  );
};

export const OfferPreview = (props: OfferPreviewProps) => {
  const stagedProduct = createMemo(() => {
    const [product, ...otherProducts] = props.offer.products;
    return product && otherProducts.length === 0 && STAGED_KINDS.has(product.kind) ? product : undefined;
  });
  return (
    <section class={styles['preview']} aria-label={props.description.title}>
      <Show when={stagedProduct()} fallback={<img class={styles['picture']} src={props.description.iconUrl} alt="" />}>
        {(product) => <ProductStage product={product()} groupLook={props.groupLook} controls={props.controls} />}
      </Show>
      <div class={styles['description']}>
        <strong>{props.description.title}</strong>
        <span>{props.description.text}</span>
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
    </section>
  );
};
