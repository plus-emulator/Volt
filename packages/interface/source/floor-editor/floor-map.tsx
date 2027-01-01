import { createEffect, createMemo, type Element as SolidElement, untrack } from 'solid-js';
import { scrollToMiddle } from '../scroll-to-middle.ts';
import type { Layer } from '../variable-pictures/layers.ts';
import { createBrushStroke } from './create-brush-stroke.ts';
import type { FloorDraft } from './create-floor-draft.ts';
import styles from './floor-map.module.css';
import { locateTile, MAP_MARGIN, type Zoom } from './map-geometry.ts';
import { MapPainter, type ShownFloor } from './map-painter.ts';
import { ScrollField } from './scroll-field.tsx';

interface FloorMapProps {
  readonly floor: FloorDraft;
  readonly shown: ShownFloor;
  readonly sheet: Layer | undefined;
  readonly zoom: Zoom;
  readonly children: SolidElement;
}

export const FloorMap = (props: FloorMapProps) => {
  let field: HTMLElement | undefined;
  let hasPainted = false;
  const canvas = document.createElement('canvas');
  const painter = createMemo(() => props.sheet && new MapPainter(canvas, props.sheet));
  const stroke = createBrushStroke(
    untrack(() => props.floor),
    {
      findTile: ({ offsetX, offsetY }) =>
        locateTile({ left: offsetX, top: offsetY - MAP_MARGIN }, props.shown.plan.length, props.zoom),
      pan: (left, top) => field?.scrollBy(left, top),
    },
  );
  createEffect(
    () => ({ mapPainter: painter(), shown: props.shown }),
    ({ mapPainter, shown }) => {
      mapPainter?.paint(shown);
      if (!hasPainted) scrollToMiddle(field);
      hasPainted = true;
    },
  );
  return (
    <ScrollField
      canTurnSideways
      onReady={(element) => {
        field = element;
      }}
    >
      <div
        class={styles['ground']}
        style={{ '--map-margin': `${MAP_MARGIN}px` }}
        onPointerDown={stroke.start}
        onPointerMove={stroke.extend}
        onPointerCancel={stroke.cancel}
      >
        {canvas}
        {props.children}
      </div>
    </ScrollField>
  );
};
