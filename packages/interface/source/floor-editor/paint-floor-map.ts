import { type FloorPlan, listAreaTiles, type Tile, type TileArea, writeTileKey } from '@volt/world';

export interface FloorMap {
  readonly plan: FloorPlan;
  readonly entryTile: Tile;
  readonly occupiedKeys: ReadonlySet<string>;
  readonly markedArea: TileArea | undefined;
  readonly tilesPerSide: number;
}

const TILE_PIXELS = 24;
const GAP_PIXELS = 1;
const DOOR_RING_PIXELS = 4;
const FURNITURE_STRIPE_PIXELS = 5;
const HUE_STEP = 29;
const FIRST_HUE = 200;
const VOID_COLOR = '#1b2833';
const INK_COLOR = '#16191c';
const DOOR_COLOR = '#ffd94a';
const MARK_COLOR = 'rgb(255 255 255 / 55%)';

const colorHeight = (height: number | undefined): string =>
  height === undefined ? VOID_COLOR : `hsl(${FIRST_HUE + height * HUE_STEP} 60% 72%)`;

const paintTile = (context: CanvasRenderingContext2D, { x, y }: Tile, map: FloorMap): void => {
  const height = map.plan.heightAt({ x, y });
  const side = TILE_PIXELS - GAP_PIXELS;
  const left = x * TILE_PIXELS;
  const top = y * TILE_PIXELS;
  context.fillStyle = colorHeight(height);
  context.fillRect(left, top, side, side);
  if (height === undefined) return;
  context.fillStyle = INK_COLOR;
  context.fillText(String(height), left + side / 2, top + side / 2);
  if (map.occupiedKeys.has(writeTileKey({ x, y }))) {
    context.fillRect(left, top + side - FURNITURE_STRIPE_PIXELS, side, FURNITURE_STRIPE_PIXELS);
  }
};

export const paintFloorMap = (canvas: HTMLCanvasElement, map: FloorMap): void => {
  const { entryTile, markedArea, tilesPerSide } = map;
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.width = tilesPerSide * TILE_PIXELS;
  canvas.height = tilesPerSide * TILE_PIXELS;
  context.font = '600 13px ubuntu, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const tile of listAreaTiles({ x: 0, y: 0, width: tilesPerSide, length: tilesPerSide })) {
    paintTile(context, tile, map);
  }
  context.strokeStyle = DOOR_COLOR;
  context.lineWidth = DOOR_RING_PIXELS;
  const ringSide = TILE_PIXELS - GAP_PIXELS - DOOR_RING_PIXELS;
  const ringInset = DOOR_RING_PIXELS / 2;
  context.strokeRect(entryTile.x * TILE_PIXELS + ringInset, entryTile.y * TILE_PIXELS + ringInset, ringSide, ringSide);
  if (!markedArea) return;
  context.fillStyle = MARK_COLOR;
  context.fillRect(
    markedArea.x * TILE_PIXELS,
    markedArea.y * TILE_PIXELS,
    markedArea.width * TILE_PIXELS,
    markedArea.length * TILE_PIXELS,
  );
};
