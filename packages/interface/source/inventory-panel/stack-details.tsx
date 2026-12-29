import type { GroupLook } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import type { ProductPreviewOpener, StagedProduct } from '../product-preview.ts';
import { ProductStage } from '../product-stage/product-stage.tsx';
import styles from './stack-details.module.css';

interface StackDetailsProps {
  readonly title: string;
  readonly text?: string;
  readonly product: StagedProduct;
  readonly groupLook?: GroupLook | undefined;
  readonly openPreview?: ProductPreviewOpener | undefined;
  readonly children: SolidElement;
}

export const StackDetails = (props: StackDetailsProps) => (
  <section class={styles['details']} aria-label={props.title}>
    <Show when={props.openPreview}>
      {(openPreview) => (
        <div class={styles['stage']}>
          <ProductStage product={props.product} groupLook={props.groupLook} openPreview={openPreview()} />
        </div>
      )}
    </Show>
    <div class={styles['description']}>
      <strong>{props.title}</strong>
      <Show when={props.text}>
        <span>{props.text}</span>
      </Show>
    </div>
    <div class={styles['buttons']}>{props.children}</div>
  </section>
);
