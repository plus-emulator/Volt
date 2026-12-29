import type { ArenaFurniture, ArenaPlan, Tile } from '@volt/world';
import type { ArenaObject, Tree } from './arena-objects.ts';
import { turnRotation } from './direction.ts';
import { listRayGuns, type RayGun } from './ray-gun.ts';
import { divide } from './whole-numbers.ts';

export const UNITS_PER_TILE = 3200;
export const HALF_TILE = UNITS_PER_TILE / 2;
const VOID_TILE = 'x';
const SIDEWAYS_ROTATIONS = new Set([2, 6]);

const NEIGHBOUR_STEPS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];

export interface ArenaTile extends Tile {
  readonly height: number;
  readonly isBlocked: boolean;
}

export type TileFinder = (x: number, y: number) => ArenaTile | undefined;

export interface Arena {
  readonly rayGuns: readonly RayGun[];
  readonly findTile: TileFinder;
}

interface GrowingTile extends Tile {
  height: number;
  pieceCount: number;
  isBlocked: boolean;
}

export const isSameTile = (first: Tile, second: Tile): boolean => first.x === second.x && first.y === second.y;

export const toTileNumber = (units: number): number => divide(units + HALF_TILE, UNITS_PER_TILE);

export const findNeighbour = (findTile: TileFinder, { x, y }: Tile, rotation: number): ArenaTile | undefined => {
  const [stepX, stepY] = NEIGHBOUR_STEPS[turnRotation(rotation, 0)] ?? [0, 0];
  return findTile(x + stepX, y + stepY);
};

const buildTiles = ({ heightmap, length, width }: ArenaPlan): readonly (GrowingTile | undefined)[] => {
  const rows = heightmap.split('\r');
  return Array.from({ length: width * length }, (_tile, position) => {
    const x = position % width;
    const y = divide(position, width);
    return rows[y]?.[x] === VOID_TILE ? undefined : { x, y, height: 0, pieceCount: 0, isBlocked: false };
  });
};

const listEdgeTiles = ({ length, rotation, width, x, y }: ArenaFurniture): readonly Tile[] => {
  const [across, down] = SIDEWAYS_ROTATIONS.has(rotation) ? [length, width] : [width, length];
  return [
    ...Array.from({ length: across - 1 }, (_tile, step) => ({ x: x + step + 1, y })),
    ...Array.from({ length: down - 1 }, (_tile, step) => ({ x, y: y + step + 1 })),
  ];
};

const coverTile = (tile: GrowingTile | undefined, { canStandOn, height }: ArenaFurniture): void => {
  if (!tile) return;
  tile.height += height;
  tile.isBlocked ||= !canStandOn;
};

export const createArena = (plan: ArenaPlan, objects: readonly ArenaObject[]): Arena => {
  const tiles = buildTiles(plan);
  const findTile = (x: number, y: number): GrowingTile | undefined =>
    x < 0 || y < 0 || x >= plan.width || y >= plan.length ? undefined : tiles[y * plan.width + x];
  for (const piece of plan.furniture) {
    const tile = findTile(piece.x, piece.y);
    if (!tile) continue;
    tile.pieceCount += 1;
    tile.isBlocked ||= tile.pieceCount > 1;
    for (const { x, y } of [tile, ...listEdgeTiles(piece)]) coverTile(findTile(x, y), piece);
  }
  for (const { height, x, y } of objects.filter((object): object is Tree => object.kind === 'tree')) {
    const tile = findTile(toTileNumber(x), toTileNumber(y));
    if (!tile) continue;
    tile.height = Math.max(0, tile.height - height);
    tile.isBlocked = true;
  }
  return { findTile, rayGuns: listRayGuns(plan.furniture) };
};
