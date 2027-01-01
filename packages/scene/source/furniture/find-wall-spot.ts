import type { Doorway, FloorPlan, Room, WallSpot } from '@volt/world';
import { HEIGHT_UNIT, type Point, TILE_HALF_HEIGHT, TILE_HALF_WIDTH } from '../projection.ts';
import { findWallRuns, findWallTop, type WallRun } from '../surfaces/wall-runs.ts';
import { findEntrance, splitAtDoor } from '../surfaces/wall-surfaces.ts';
import type { FurnitureSize } from './furniture-art.ts';

const TILE_RADIUS = 0.5;

interface WallFace {
  readonly run: WallRun;
  readonly parts: readonly WallRun[];
}

export interface RoomWalls {
  readonly doorway: Doorway | undefined;
  readonly top: number;
  readonly wallStepsPerTile: number;
  readonly faces: readonly WallFace[];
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
  { top, wallStepsPerTile }: RoomWalls,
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
  { parts, run }: WallFace,
  point: WallPoint,
  { height, top, width }: Pick<FurnitureSize, 'height' | 'width'> & Pick<RoomWalls, 'top'>,
): WallPoint | undefined => {
  const start = run.start - TILE_RADIUS;
  const end = start + run.length;
  const isOnFace = parts.some((part) => isOnWall(part, point, top));
  if (!isOnFace || width > run.length || height > top - run.bottom) return undefined;
  return {
    along: keepInside(point.along, start + width / 2, end - width / 2),
    z: keepInside(point.z, run.bottom + height / 2, top - height / 2),
  };
};

const WALLS_BY_FLOOR = new WeakMap<FloorPlan, RoomWalls>();

const measureWalls = ({ doorway, floorPlan, wallStepsPerTile }: Room): RoomWalls => {
  const interiorFloor = doorway ? floorPlan.withoutTile(doorway) : floorPlan;
  const entrance = findEntrance(doorway, floorPlan);
  const runs = [...findWallRuns(interiorFloor, 'west'), ...findWallRuns(interiorFloor, 'north')];
  return {
    doorway,
    top: findWallTop(floorPlan),
    wallStepsPerTile,
    faces: runs.map((run) => ({ run, parts: splitAtDoor(run, entrance) })),
  };
};

export const findWalls = (room: Room): RoomWalls => {
  const known = WALLS_BY_FLOOR.get(room.floorPlan);
  if (known && known.doorway === room.doorway) return known;
  const walls = measureWalls(room);
  WALLS_BY_FLOOR.set(room.floorPlan, walls);
  return walls;
};

export const findWallSpot = (
  point: Point,
  walls: RoomWalls,
  { height, width }: FurnitureSize,
): WallSpot | undefined => {
  const limits = { height, width, top: walls.top };
  for (const face of walls.faces) {
    const wallPoint = fitOnRun(face, projectOntoWall(face.run, point), limits);
    if (wallPoint) return writeSpot(face.run, wallPoint, walls);
  }
  return undefined;
};
