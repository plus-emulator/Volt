import type { Room, WallSpot } from '@volt/world';
import { HEIGHT_UNIT, type Point, TILE_HALF_HEIGHT, TILE_HALF_WIDTH } from '../projection.ts';
import { findWallRuns, findWallTop, type WallRun } from '../surfaces/wall-runs.ts';
import { type Entrance, findEntrance, splitAtDoor } from '../surfaces/wall-surfaces.ts';
import type { FurnitureSize } from './furniture-art.ts';

const TILE_RADIUS = 0.5;

interface WallScale {
  readonly top: number;
  readonly wallStepsPerTile: number;
}

interface WallPoint {
  readonly along: number;
  readonly z: number;
}

const projectOntoWall = ({ line, side }: WallRun, { x, y }: Point): WallPoint => {
  const plane = line - TILE_RADIUS;
  const along = side === 'west' ? plane - x / TILE_HALF_WIDTH : plane + x / TILE_HALF_WIDTH;
  return { along, z: ((plane + along) * TILE_HALF_HEIGHT - y) / HEIGHT_UNIT };
};

const keepInside = (value: number, start: number, end: number): number => Math.min(Math.max(value, start), end);

const writeSpot = (
  { line, side }: WallRun,
  { along, z }: WallPoint,
  { top, wallStepsPerTile }: WallScale,
): WallSpot => {
  const isWest = side === 'west';
  const tile = Math.floor(along + TILE_RADIUS);
  const distance = (along + TILE_RADIUS - tile) * wallStepsPerTile;
  return {
    side: isWest ? 'left' : 'right',
    x: isWest ? line - 1 : tile,
    y: isWest ? tile : line - 1,
    stepsAcross: Math.trunc(isWest ? wallStepsPerTile - distance : distance),
    stepsDown: Math.trunc((top - z) * wallStepsPerTile + distance / 2),
  };
};

const isOnWall = (run: WallRun, { along, z }: WallPoint, top: number): boolean => {
  const start = run.start - TILE_RADIUS;
  return along >= start && along <= start + run.length && z >= run.bottom && z <= top;
};

const fitOnRun = (
  run: WallRun,
  point: WallPoint,
  { entrance, height, top, width }: FurnitureSize & { readonly entrance: Entrance | undefined; readonly top: number },
): WallPoint | undefined => {
  const start = run.start - TILE_RADIUS;
  const end = start + run.length;
  const isOnFace = splitAtDoor(run, entrance).some((part) => isOnWall(part, point, top));
  if (!isOnFace || width > run.length || height > top - run.bottom) return undefined;
  return {
    along: keepInside(point.along, start + width / 2, end - width / 2),
    z: keepInside(point.z, run.bottom + height / 2, top - height / 2),
  };
};

export const findWallSpot = (
  point: Point,
  { doorway, floorPlan, wallStepsPerTile }: Room,
  size: FurnitureSize,
): WallSpot | undefined => {
  const interiorFloor = doorway ? floorPlan.withoutTile(doorway) : floorPlan;
  const entrance = findEntrance(doorway, floorPlan);
  const top = findWallTop(floorPlan);
  for (const run of [...findWallRuns(interiorFloor, 'west'), ...findWallRuns(interiorFloor, 'north')]) {
    const wallPoint = fitOnRun(run, projectOntoWall(run, point), { ...size, entrance, top });
    if (wallPoint) return writeSpot(run, wallPoint, { top, wallStepsPerTile });
  }
  return undefined;
};
