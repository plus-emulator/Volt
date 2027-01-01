import type { FloorPlanDraft } from '@volt/world';
import { createEffect, onCleanup } from 'solid-js';
import { scrollToMiddle } from '../scroll-to-middle.ts';
import type { Layer } from '../variable-pictures/layers.ts';
import styles from './floor-map.module.css';
import { paintFloorPreview } from './paint-floor-preview.ts';
import { ScrollField } from './scroll-field.tsx';

interface FloorStageProps {
  readonly draft: FloorPlanDraft;
  readonly sheet: Layer | undefined;
  readonly revertCount: number;
}

const MILLISECONDS_BETWEEN_PREVIEWS = 2000;

export const FloorStage = (props: FloorStageProps) => {
  let field: HTMLElement | undefined;
  let paintedAt: number | undefined;
  let paintedRevert = 0;
  let timer = 0;
  const canvas = document.createElement('canvas');
  const paint = (sheet: Layer, draft: FloorPlanDraft): void => {
    paintFloorPreview(canvas, sheet, draft);
    if (paintedAt === undefined) scrollToMiddle(field);
    paintedAt = performance.now();
  };
  createEffect(
    () => ({ sheet: props.sheet, draft: props.draft, revertCount: props.revertCount }),
    ({ draft, revertCount, sheet }) => {
      clearTimeout(timer);
      if (!sheet) return;
      const waited = performance.now() - (paintedAt ?? Number.NEGATIVE_INFINITY);
      const isReverted = revertCount !== paintedRevert;
      paintedRevert = revertCount;
      if (isReverted || waited >= MILLISECONDS_BETWEEN_PREVIEWS) paint(sheet, draft);
      else timer = window.setTimeout(paint, MILLISECONDS_BETWEEN_PREVIEWS - waited, sheet, draft);
    },
  );
  onCleanup(() => clearTimeout(timer));
  return (
    <section class={styles['stage']} aria-label="Preview of the room">
      <ScrollField
        onReady={(element) => {
          field = element;
        }}
      >
        {canvas}
      </ScrollField>
    </section>
  );
};
