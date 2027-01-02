import type { FloorPlan, Position } from '@volt/world';
import { type Point, projectPosition } from '../projection.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import type { Landscape, SidedAsset } from './landscape.ts';
import { PIXELS_PER_TILE, type Surface, TILE_RADIUS } from './surface.ts';
import { PLAIN_PATTERN } from './surface-patterns.ts';
import { findWallRuns, type WallRun, type WallSide } from './wall-runs.ts';
import { buildFace } from './wall-surfaces.ts';
import { WHITE } from '../sprite.ts';

const MILLISECONDS_PER_SECOND = 1000;
const WALL_SLOPES: Readonly<Record<WallSide, number>> = { west: -0.5, north: 0.5 };

export interface RoomWindow {
  readonly side: WallSide;
  readonly position: Position;
  readonly maskName: string;
}

interface ViewOptions {
  readonly walls: readonly ViewedWall[];
  readonly landscape: Landscape;
  readonly now: number;
}

export interface ViewedWall {
  readonly run: WallRun;
  readonly face: Surface;
  readonly distance: number;
  readonly landscapeWidth: number;
}

const placeOnWall = (corner: Point, side: WallSide, { frame, isFlipped, offsetX, offsetY }: SpriteAsset): Surface => {
  const slope = WALL_SLOPES[side];
  return {
    origin: { x: corner.x + offsetX, y: corner.y + offsetX * slope + offsetY },
    across: { x: frame.width, y: frame.width * slope },
    down: { x: 0, y: frame.height },
    frame,
    textureX: isFlipped ? frame.width : 0,
    textureY: 0,
    textureWidth: isFlipped ? -frame.width : frame.width,
    textureHeight: frame.height,
    tint: WHITE,
  };
};

const alignToFloor = (
  { distance, face, run: { side } }: ViewedWall,
  assets: SidedAsset | undefined,
): readonly Surface[] => {
  const asset = assets?.[side];
  if (!asset) return [];
  const { frame, isFlipped } = asset;
  const shownHeight = Math.min(frame.height, face.textureHeight);
  return [
    {
      ...face,
      origin: { x: face.origin.x, y: face.origin.y + face.textureHeight - shownHeight },
      down: { x: 0, y: shownHeight },
      frame,
      textureX: isFlipped ? -distance : distance,
      textureY: frame.height - shownHeight,
      textureWidth: isFlipped ? -face.textureWidth : face.textureWidth,
      textureHeight: shownHeight,
      tint: face.tint,
    },
  ];
};

const floatClouds = (
  { distance, face, landscapeWidth, run: { side } }: ViewedWall,
  { clouds }: Landscape,
  now: number,
): readonly Surface[] =>
  clouds.flatMap(({ asset, tilesPerSecond, x, y }) => {
    const drift = (tilesPerSecond * PIXELS_PER_TILE * now) / MILLISECONDS_PER_SECOND;
    const left = Math.trunc((x * landscapeWidth + drift) % landscapeWidth) - distance;
    const offsetY = Math.trunc(y * face.textureHeight);
    return [left, left - landscapeWidth]
      .filter((offsetX) => offsetX > -asset.frame.width && offsetX < face.textureWidth)
      .map((offsetX) => placeOnWall(face.origin, side, { ...asset, offsetX, offsetY }));
  });

const hasWindow = ({ length, line, side, start }: WallRun, windows: readonly RoomWindow[]): boolean =>
  windows.some(({ position, side: windowSide }) => {
    const [across, along] = windowSide === 'west' ? [position.x, position.y] : [position.y, position.x];
    const first = start - TILE_RADIUS;
    return side === windowSide && across === line - TILE_RADIUS && along >= first && along <= first + length;
  });

export const findViewedWalls = (floorPlan: FloorPlan): readonly ViewedWall[] => {
  const walls = findWallRuns(floorPlan);
  const runs = [...walls.filter(({ side }) => side === 'west'), ...walls.filter(({ side }) => side === 'north')];
  const landscapeWidth = runs.reduce((width, { length }) => width + length * PIXELS_PER_TILE, 0);
  let distance = 0;
  return runs.map((run) => {
    const wall = { run, face: buildFace(run, floorPlan.wallTop, PLAIN_PATTERN), distance, landscapeWidth };
    distance += wall.face.textureWidth;
    return wall;
  });
};

export const findOpenings = (
  windows: readonly RoomWindow[],
  masks: ReadonlyMap<string, SidedAsset>,
): readonly Surface[] =>
  windows.flatMap(({ maskName, position, side }) => {
    const mask = masks.get(maskName)?.[side];
    return mask ? [placeOnWall(projectPosition(position), side, mask)] : [];
  });

export const buildViews = (
  windows: readonly RoomWindow[],
  { landscape, now, walls }: ViewOptions,
): readonly Surface[] =>
  walls
    .filter(({ run }) => hasWindow(run, windows))
    .flatMap((wall) => [
      { ...wall.face, tint: landscape.tint },
      ...alignToFloor(wall, landscape.sky),
      ...floatClouds(wall, landscape, now),
      ...alignToFloor(wall, landscape.skyline),
    ]);
