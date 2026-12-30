import type { GroupLook } from '@volt/world';
import { createEffect, createMemo, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ProductPreview, ProductPreviewOpener, StagedProduct, TurnStep } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './product-stage.module.css';

interface ProductStageProps {
  readonly product: StagedProduct;
  readonly groupLook: GroupLook | undefined;
  readonly canTurn: boolean;
  readonly openPreview: ProductPreviewOpener;
}

const isSameProduct = (first: StagedProduct, second: StagedProduct): boolean =>
  first.kind === second.kind && first.typeId === second.typeId && first.variant === second.variant;

const LOOK_FIELDS: readonly (keyof GroupLook)[] = ['id', 'badge', 'firstColor', 'secondColor'];

const isSameLook = (first: GroupLook | undefined, second: GroupLook | undefined): boolean =>
  LOOK_FIELDS.every((field) => first?.[field] === second?.[field]);

export const ProductStage = (props: ProductStageProps) => {
  let preview: Promise<ProductPreview> | undefined;
  const shownProduct = createMemo(() => props.product, { equals: isSameProduct });
  const shownLook = createMemo(() => props.groupLook, { equals: isSameLook });
  createEffect(
    () => ({ product: shownProduct(), groupLook: shownLook() }),
    ({ groupLook, product }) => void preview?.then(({ show }) => show(product, groupLook)),
  );
  onCleanup(() => void preview?.then(({ close }) => close()));
  const turn = (step: TurnStep): void => void preview?.then((shown) => shown.turn(step));
  return (
    <div class={styles['frame']}>
      <div
        ref={(stage) => {
          preview = props.openPreview(stage);
        }}
        class={styles['stage']}
      />
      <Show when={props.canTurn && props.product.kind !== 'wall'}>
        <div class={styles['turn']}>
          <PushButton label="Turn left" onPress={() => turn(-1)}>
            <ArtIcon name="arrow-left" title="←" />
          </PushButton>
          <PushButton label="Turn right" onPress={() => turn(1)}>
            <ArtIcon name="arrow-right" title="→" />
          </PushButton>
        </div>
      </Show>
    </div>
  );
};
