import { type FloorPlanDraft, listAreaTiles, spanTiles, type Tile } from '@volt/world';
import type { FloorDraft } from './create-floor-draft.ts';
import { listLineTiles } from './list-line-tiles.ts';

interface Stroke {
  readonly firstTile: Tile;
  readonly before: FloorPlanDraft;
  readonly isMarking: boolean;
  readonly lastTile: Tile;
  readonly hasMoved: boolean;
}

interface StrokeField {
  readonly findTile: (event: PointerEvent) => Tile;
  readonly pan: (left: number, top: number) => void;
}

export const createBrushStroke = (floor: FloorDraft, { findTile, pan }: StrokeField) => {
  let stroke: Stroke | undefined;
  const cancel = (): void => {
    if (stroke) floor.change(stroke.before);
    stroke = undefined;
  };
  const lead = (led: Stroke, tile: Tile): Stroke | undefined => {
    const { before, firstTile, isMarking, lastTile } = led;
    if (tile.x === lastTile.x && tile.y === lastTile.y) return led;
    if (isMarking) floor.paintOver(before, listAreaTiles(spanTiles(firstTile, tile)));
    else if (!floor.paint(listLineTiles(lastTile, tile))) return undefined;
    return { ...led, lastTile: tile, hasMoved: true };
  };
  const finish = (): void => {
    if (stroke?.isMarking && !stroke.hasMoved) floor.takeHeight(stroke.firstTile);
    stroke = undefined;
  };
  return {
    start: (event: PointerEvent): void => {
      if (!event.isPrimary) cancel();
      if (!event.isPrimary || event.button !== 0) return;
      addEventListener('pointerup', finish, { capture: true, once: true });
      const tile = findTile(event);
      stroke = { firstTile: tile, lastTile: tile, before: floor.draft(), isMarking: event.shiftKey, hasMoved: false };
      if (!stroke.isMarking && !floor.paint([tile])) stroke = undefined;
    },
    extend: (event: PointerEvent): void => {
      if (!event.isPrimary) pan(-event.movementX, -event.movementY);
      else if (stroke) stroke = lead(stroke, findTile(event));
    },
    cancel,
  };
};
