import type { GroupLook } from '@volt/world';
import { createEffect, onCleanup, Show } from 'solid-js';
import type { ProductPreview, ProductPreviewOpener, StagedProduct } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './product-stage.module.css';

interface ProductStageProps {
  readonly product: StagedProduct;
  readonly groupLook: GroupLook | undefined;
  readonly openPreview: ProductPreviewOpener;
}

export const ProductStage = (props: ProductStageProps) => {
  let preview: ProductPreview | undefined;
  createEffect(
    () => ({ product: props.product, groupLook: props.groupLook }),
    ({ groupLook, product }) => preview?.show(product, groupLook),
  );
  onCleanup(() => preview?.close());
  return (
    <div class={styles['frame']}>
      <div
        ref={(stage) => {
          preview = props.openPreview(stage);
        }}
        class={styles['stage']}
      />
      <Show when={props.product.kind !== 'wall'}>
        <div class={styles['turn']}>
          <PushButton label="Rotate" onPress={() => preview?.turn()}>
            ↻
          </PushButton>
        </div>
      </Show>
    </div>
  );
};
