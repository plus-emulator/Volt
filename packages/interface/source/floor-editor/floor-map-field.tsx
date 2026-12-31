import { type FloorPlanDraft, LONGEST_FLOOR, type TileArea } from '@volt/world';
import { createMemo, createSignal, createUniqueId } from 'solid-js';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { createTileCursor } from './create-tile-cursor.ts';
import { describeTile } from './describe-tile.ts';
import styles from './floor-editor.module.css';
import { FloorMap } from './floor-map.tsx';
import { MapFrame } from './map-frame.tsx';
import type { PaintedFloorMap } from './paint-floor-map.ts';

interface FloorMapFieldProps {
  readonly draft: FloorPlanDraft;
  readonly occupiedKeys: ReadonlySet<string>;
  readonly onPaint: (area: TileArea) => void;
}

const GROWTH_STEP = 8;

export const FloorMapField = (props: FloorMapFieldProps) => {
  const hintId = createUniqueId();
  const [hasCursor, setHasCursor] = createSignal(false);
  const tilesPerSide = createMemo(() => {
    const { length, width } = props.draft.plan;
    const { x, y } = props.draft.entryTile;
    const longestSide = Math.max(length, width, x + 1, y + 1) + 1;
    return Math.min(LONGEST_FLOOR, Math.ceil(longestSide / GROWTH_STEP) * GROWTH_STEP);
  });
  const cursor = createTileCursor({
    firstTile: () => props.draft.entryTile,
    tilesPerSide,
    onPaint: (area) => props.onPaint(area),
  });
  const cursorTile = () => (hasCursor() ? cursor.tile() : undefined);
  const map = (): PaintedFloorMap => ({
    plan: props.draft.plan,
    entryTile: props.draft.entryTile,
    occupiedKeys: props.occupiedKeys,
    tilesPerSide: tilesPerSide(),
    markedArea: hasCursor() ? cursor.area() : undefined,
    cursorTile: cursorTile(),
  });

  return (
    <MapFrame cursorTile={cursorTile()} tilesPerSide={tilesPerSide()}>
      <FloorMap map={map()} onPaint={props.onPaint} />
      <input
        class={styles['cursor']}
        type="range"
        aria-label="Tile of the floor"
        aria-describedby={hintId}
        aria-valuetext={describeTile(map(), cursor.tile(), cursor.area())}
        min={0}
        max={tilesPerSide() ** 2 - 1}
        value={cursor.tile().y * tilesPerSide() + cursor.tile().x}
        onInput={({ currentTarget: { valueAsNumber } }) => cursor.place(valueAsNumber)}
        onFocus={() => setHasCursor(true)}
        onBlur={() => setHasCursor(false)}
        onKeyDown={cursor.takeKey}
      />
      <span id={hintId}>
        <HiddenText>
          Press a tile or drag over an area. With a keyboard, move with the arrow keys, hold Shift to mark an area and
          press Space. A dull tile holds furniture and keeps its height.
        </HiddenText>
      </span>
    </MapFrame>
  );
};
