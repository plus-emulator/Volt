import type { TileArea } from '@volt/world';
import { createEffect } from 'solid-js';
import { createTileDrag } from './create-tile-drag.ts';
import styles from './floor-editor.module.css';
import { type PaintedFloorMap, paintFloorMap } from './paint-floor-map.ts';

interface FloorMapProps {
  readonly map: PaintedFloorMap;
  readonly onPaint: (area: TileArea) => void;
}

export const FloorMap = (props: FloorMapProps) => {
  let canvas: HTMLCanvasElement | undefined;
  const { cancel, extend, finish, markedArea, start } = createTileDrag(
    () => props.map.tilesPerSide,
    (area) => props.onPaint(area),
  );

  createEffect(
    () => ({ ...props.map, markedArea: markedArea() ?? props.map.markedArea }),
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
      onPointerDown={start}
      onPointerMove={extend}
      onPointerUp={finish}
      onPointerCancel={cancel}
    />
  );
};
