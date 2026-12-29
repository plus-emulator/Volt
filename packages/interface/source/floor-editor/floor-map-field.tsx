import { type FloorPlanDraft, LONGEST_FLOOR, type TileArea } from '@volt/world';
import { createEffect, createMemo } from 'solid-js';
import { createTileDrag } from './create-tile-drag.ts';
import styles from './floor-editor.module.css';
import { paintFloorMap } from './paint-floor-map.ts';

interface FloorMapFieldProps {
  readonly draft: FloorPlanDraft;
  readonly occupiedKeys: ReadonlySet<string>;
  readonly onPaint: (area: TileArea) => void;
}

const GROWTH_STEP = 8;

export const FloorMapField = (props: FloorMapFieldProps) => {
  let canvas: HTMLCanvasElement | undefined;
  const tilesPerSide = createMemo(() => {
    const { length, width } = props.draft.plan;
    const { x, y } = props.draft.entryTile;
    const longestSide = Math.max(length, width, x + 1, y + 1) + 1;
    return Math.min(LONGEST_FLOOR, Math.ceil(longestSide / GROWTH_STEP) * GROWTH_STEP);
  });
  const { cancel, extend, finish, markedArea, start } = createTileDrag(tilesPerSide, (area) => props.onPaint(area));

  createEffect(
    () => ({
      plan: props.draft.plan,
      entryTile: props.draft.entryTile,
      occupiedKeys: props.occupiedKeys,
      markedArea: markedArea(),
      tilesPerSide: tilesPerSide(),
    }),
    (map) => {
      if (canvas) paintFloorMap(canvas, map);
    },
  );

  return (
    <canvas
      ref={(field) => {
        canvas = field;
      }}
      class={styles['map']}
      aria-label="The floor from above"
      onPointerDown={start}
      onPointerMove={extend}
      onPointerUp={finish}
      onPointerCancel={cancel}
    />
  );
};
