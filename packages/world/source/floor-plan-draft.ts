import { type EntryTile, FloorPlan, type Tile } from './floor-plan.ts';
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

const writeHeight = (height: number | undefined): string => height?.toString(HEIGHT_RADIX) ?? VOID_TILE;

const writeRows = (tiles: readonly Tile[], findHeight: (tile: Tile) => number | undefined): string => {
  const width = Math.max(0, ...tiles.map(({ x }) => x + 1));
  const length = Math.max(0, ...tiles.map(({ y }) => y + 1));
  const writeRow = (y: number): string =>
    Array.from({ length: width }, (_symbol, x) => writeHeight(findHeight({ x, y }))).join('');
  return Array.from({ length }, (_row, y) => writeRow(y)).join('\r');
};

const listFloorTiles = (plan: FloorPlan): readonly Tile[] =>
  listAreaTiles({ x: 0, y: 0, width: plan.width, length: plan.length }).filter(
    (tile) => plan.heightAt(tile) !== undefined,
  );

export const writeTileKey = ({ x, y }: Tile): string => `${x},${y}`;

export const writeHeightmap = (plan: FloorPlan): string =>
  writeRows(listFloorTiles(plan), (tile) => plan.heightAt(tile));

export const changeTiles = (
  plan: FloorPlan,
  tiles: readonly Tile[],
  changeHeight: (height: number | undefined) => number | undefined,
): FloorPlan => {
  const changedKeys = new Set(tiles.map(writeTileKey));
  const heightmap = writeRows([...listFloorTiles(plan), ...tiles], (tile) =>
    changedKeys.has(writeTileKey(tile)) ? changeHeight(plan.heightAt(tile)) : plan.heightAt(tile),
  );
  return new FloorPlan(heightmap, plan.fixedWallHeight);
};

export const changeWallHeight = (plan: FloorPlan, fixedWallHeight: number): FloorPlan =>
  new FloorPlan(writeHeightmap(plan), fixedWallHeight);

export const trimPlan = (plan: FloorPlan): FloorPlan => changeWallHeight(plan, plan.fixedWallHeight);
