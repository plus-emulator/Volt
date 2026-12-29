import { type FloorPlan, listAreaTiles, type Tile, type TileArea, writeTileKey } from '@volt/world';

interface Ring {
  readonly color: string;
  readonly pixels: number;
}

export interface PaintedFloorMap {
  readonly plan: FloorPlan;
  readonly entryTile: Tile;
  readonly occupiedKeys: ReadonlySet<string>;
  readonly markedArea: TileArea | undefined;
  readonly cursorTile: Tile | undefined;
  readonly tilesPerSide: number;
}

const TILE_PIXELS = 24;
const GAP_PIXELS = 1;
const FURNITURE_STRIPE_PIXELS = 5;
const HUE_STEP = 29;
const FIRST_HUE = 200;
const VOID_COLOR = '#1b2833';
const INK_COLOR = '#16191c';
const DOOR_RING: Ring = { color: '#ffd94a', pixels: 4 };
const CURSOR_EDGE: Ring = { color: INK_COLOR, pixels: 6 };
const CURSOR_RING: Ring = { color: '#ffffff', pixels: 3 };
const MARK_COLOR = 'rgb(255 255 255 / 55%)';

const colorHeight = (height: number | undefined): string =>
  height === undefined ? VOID_COLOR : `hsl(${FIRST_HUE + height * HUE_STEP} 60% 72%)`;

const paintTile = (context: CanvasRenderingContext2D, { x, y }: Tile, map: PaintedFloorMap): void => {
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

const ringTile = (context: CanvasRenderingContext2D, { x, y }: Tile, { color, pixels }: Ring): void => {
  const side = TILE_PIXELS - GAP_PIXELS - pixels;
  context.strokeStyle = color;
  context.lineWidth = pixels;
  context.strokeRect(x * TILE_PIXELS + pixels / 2, y * TILE_PIXELS + pixels / 2, side, side);
};

const markArea = (context: CanvasRenderingContext2D, { length, width, x, y }: TileArea): void => {
  context.fillStyle = MARK_COLOR;
  context.fillRect(x * TILE_PIXELS, y * TILE_PIXELS, width * TILE_PIXELS, length * TILE_PIXELS);
};

export const paintFloorMap = (canvas: HTMLCanvasElement, map: PaintedFloorMap): void => {
  const { cursorTile, entryTile, markedArea, tilesPerSide } = map;
  const context = canvas.getContext('2d');
  if (!context) return;
  const side = tilesPerSide * TILE_PIXELS;
  if (canvas.width === side && canvas.height === side) context.clearRect(0, 0, side, side);
  else {
    canvas.width = side;
    canvas.height = side;
  }
  context.font = '600 13px ubuntu, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const tile of listAreaTiles({ x: 0, y: 0, width: tilesPerSide, length: tilesPerSide })) {
    paintTile(context, tile, map);
  }
  ringTile(context, entryTile, DOOR_RING);
  if (markedArea) markArea(context, markedArea);
  if (!cursorTile) return;
  ringTile(context, cursorTile, CURSOR_EDGE);
  ringTile(context, cursorTile, CURSOR_RING);
};
