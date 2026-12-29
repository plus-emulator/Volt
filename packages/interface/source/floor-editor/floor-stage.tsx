import type { FloorPlanDraft } from '@volt/world';
import { createEffect, onCleanup } from 'solid-js';
import type { FloorPreview, FloorPreviewOpener } from '../floor-preview.ts';
import styles from './floor-editor.module.css';

interface FloorStageProps {
  readonly draft: FloorPlanDraft;
  readonly openFloorPreview: FloorPreviewOpener;
}

export const FloorStage = (props: FloorStageProps) => {
  let preview: FloorPreview | undefined;
  createEffect(
    () => props.draft,
    (draft) => preview?.show(draft),
  );
  onCleanup(() => preview?.close());
  return (
    <section class={styles['stage']} aria-label="Preview of the room">
      <div
        ref={(view) => {
          preview = props.openFloorPreview(view);
        }}
        class={styles['view']}
      />
    </section>
  );
};
