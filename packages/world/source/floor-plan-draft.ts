import { type EntryTile, FloorPlan, type Tile, VOID_HEIGHT } from './floor-plan.ts';
import { listAreaTiles } from './tile-area.ts';

const VOID_TILE = 'x';
const HEIGHT_RADIX = 36;

export const LONGEST_FLOOR = 64;
export const HIGHEST_FLOOR = 32;

export interface FloorPlanDraft {
  readonly plan: FloorPlan;
  readonly entryTile: EntryTile;
  readonly wallThickness: number;
  readonly floorThickness: number;
}

interface FloorSize {
  readonly width: number;
  readonly length: number;
}

type HeightChange = (height: number | undefined) => number | undefined;

export const writeTileKey = ({ x, y }: Tile): string => `${x},${y}`;

export const writeHeightmap = (plan: FloorPlan): string => {
  const floorTiles = listAreaTiles({ x: 0, y: 0, width: plan.width, length: plan.length }).filter(
    (tile) => plan.heightAt(tile) !== undefined,
  );
  const width = Math.max(0, ...floorTiles.map(({ x }) => x + 1));
  const length = Math.max(0, ...floorTiles.map(({ y }) => y + 1));
  const writeRow = (y: number): string =>
    Array.from({ length: width }, (_symbol, x) => plan.heightAt({ x, y })?.toString(HEIGHT_RADIX) ?? VOID_TILE).join(
      '',
    );
  return Array.from({ length }, (_row, y) => writeRow(y)).join('\r');
};

const growToHold = ({ length, width }: FloorSize, tiles: readonly Tile[]): FloorSize => ({
  width: tiles.reduce((widest, { x }) => Math.max(widest, x + 1), width),
  length: tiles.reduce((longest, { y }) => Math.max(longest, y + 1), length),
});

export const changeTiles = (plan: FloorPlan, tiles: readonly Tile[], changeHeight: HeightChange): FloorPlan => {
  const { length, width } = growToHold(plan, tiles);
  const heights = plan.copyHeights(width, length);
  const isAloneAtEdge = (tile: Tile): boolean => {
    const isOther = (x: number, y: number): boolean =>
      (x !== tile.x || y !== tile.y) && heights[y * width + x] !== VOID_HEIGHT;
    for (let x = 0; x < width; x += 1) if (isOther(x, 0)) return false;
    for (let y = 0; y < length; y += 1) if (isOther(0, y)) return false;
    return true;
  };
  let changedSize: FloorSize = plan;
  for (const tile of tiles) {
    const position = tile.y * width + tile.x;
    const height = heights[position];
    if ((tile.x > 0 && tile.y > 0) || isAloneAtEdge(tile)) {
      heights[position] = changeHeight(height === VOID_HEIGHT ? undefined : height) ?? VOID_HEIGHT;
      changedSize = growToHold(changedSize, [tile]);
    }
  }
  return new FloorPlan({ width, length, heights }, plan.fixedWallHeight).resize(changedSize);
};
