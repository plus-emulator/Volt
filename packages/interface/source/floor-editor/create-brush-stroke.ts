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

type MapPointerEvent = PointerEvent & { readonly currentTarget: HTMLElement };

export const createBrushStroke = (floor: FloorDraft, findTile: (event: PointerEvent) => Tile) => {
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
  return {
    start: (event: MapPointerEvent): void => {
      if (!event.isPrimary) cancel();
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const tile = findTile(event);
      stroke = { firstTile: tile, lastTile: tile, before: floor.draft(), isMarking: event.shiftKey, hasMoved: false };
      if (!stroke.isMarking && !floor.paint([tile])) stroke = undefined;
    },
    extend: (event: MapPointerEvent): void => {
      if (!event.isPrimary) event.currentTarget.parentElement?.scrollBy(-event.movementX, -event.movementY);
      else if (stroke) stroke = lead(stroke, findTile(event));
    },
    finish: (): void => {
      if (stroke?.isMarking && !stroke.hasMoved) floor.takeHeight(stroke.firstTile);
      stroke = undefined;
    },
    cancel,
  };
};
