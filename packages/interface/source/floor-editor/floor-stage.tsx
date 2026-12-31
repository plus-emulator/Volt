import type { FloorPlanDraft } from '@volt/world';
import { createEffect, onCleanup } from 'solid-js';
import { scrollToMiddle } from '../scroll-to-middle.ts';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import type { Layer } from '../variable-pictures/layers.ts';
import styles from './floor-map.module.css';
import { paintFloorPreview } from './paint-floor-preview.ts';

interface FloorStageProps {
  readonly draft: FloorPlanDraft;
  readonly sheet: Layer | undefined;
}

const MILLISECONDS_BETWEEN_PREVIEWS = 2000;

export const FloorStage = (props: FloorStageProps) => {
  let field: HTMLElement | undefined;
  let paintedAt: number | undefined;
  let timer = 0;
  const canvas = document.createElement('canvas');
  const paint = (sheet: Layer, draft: FloorPlanDraft): void => {
    paintFloorPreview(canvas, sheet, draft);
    if (paintedAt === undefined) scrollToMiddle(field);
    paintedAt = performance.now();
  };
  createEffect(
    () => ({ sheet: props.sheet, draft: props.draft }),
    ({ draft, sheet }) => {
      clearTimeout(timer);
      if (!sheet) return;
      const waited = performance.now() - (paintedAt ?? Number.NEGATIVE_INFINITY);
      if (waited >= MILLISECONDS_BETWEEN_PREVIEWS) paint(sheet, draft);
      else timer = window.setTimeout(paint, MILLISECONDS_BETWEEN_PREVIEWS - waited, sheet, draft);
    },
  );
  onCleanup(() => clearTimeout(timer));
  return (
    <section class={styles['stage']} aria-label="Preview of the room">
      <div
        ref={(element) => {
          field = element;
        }}
        class={[scrollStyles['steady'], styles['field']]}
      >
        <div class={styles['paper']}>{canvas}</div>
      </div>
    </section>
  );
};
