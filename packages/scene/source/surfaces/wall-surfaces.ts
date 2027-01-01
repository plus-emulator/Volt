import type { Doorway, FloorPlan } from '@volt/world';
import { HEIGHT_UNIT, projectVector } from '../projection.ts';
import { PIXELS_PER_TILE, type Surface, shade, TILE_RADIUS } from './surface.ts';
import { type Pattern, PLAIN_PATTERN } from './surface-patterns.ts';
import { findWallRuns, findWallTop, type WallRun } from './wall-runs.ts';

const DOOR_HEIGHT = 85 / HEIGHT_UNIT;
const WEST_BRIGHTNESS = 0xcccccc;
const NORTH_BRIGHTNESS = 0xffffff;
const TOP_BRIGHTNESS = 0x999999;

export interface Entrance extends Doorway {
  readonly height: number;
}

export const findEntrance = (doorway: Doorway | undefined, floorPlan: FloorPlan): Entrance | undefined => {
  const height = doorway && floorPlan.heightAt(doorway);
  return doorway && height !== undefined ? { ...doorway, height } : undefined;
};

interface WallStyle {
  readonly pattern: Pattern;
  readonly thickness: number;
  readonly floorThickness: number;
  readonly entrance: Entrance | undefined;
  readonly shownFloor: FloorPlan;
}

export const buildFace = (
  { bottom, length, line, side, start }: WallRun,
  top: number,
  { frame, tint }: Pattern,
): Surface => {
  const edge = line - TILE_RADIUS;
  const isWest = side === 'west';
  return {
    origin: isWest
      ? projectVector(edge, start + length - TILE_RADIUS, top)
      : projectVector(start - TILE_RADIUS, edge, top),
    across: isWest ? projectVector(0, -length, 0) : projectVector(length, 0, 0),
    down: projectVector(0, 0, bottom - top),
    frame,
    textureX: 0,
    textureY: 0,
    textureWidth: length * PIXELS_PER_TILE,
    textureHeight: (top - bottom) * PIXELS_PER_TILE,
    tint: shade(tint, isWest ? WEST_BRIGHTNESS : NORTH_BRIGHTNESS),
    plane: { facing: isWest ? 'east' : 'south', offset: edge },
  };
};

const buildCap = (run: WallRun, top: number, { pattern, thickness }: WallStyle): Surface => ({
  ...buildFace(run, top, { frame: undefined, tint: pattern.tint }),
  down: run.side === 'west' ? projectVector(-thickness, 0, 0) : projectVector(0, -thickness, 0),
  tint: shade(pattern.tint, TOP_BRIGHTNESS),
  plane: { facing: 'up', offset: top },
});

const buildEnd = (run: WallRun, top: number, { floorThickness, pattern, thickness }: WallStyle): Surface => {
  const isWest = run.side === 'west';
  const face = buildFace({ ...run, bottom: run.bottom - floorThickness }, top, PLAIN_PATTERN);
  return {
    ...face,
    origin: isWest ? face.origin : { x: face.origin.x + face.across.x, y: face.origin.y + face.across.y },
    across: isWest ? projectVector(-thickness, 0, 0) : projectVector(0, -thickness, 0),
    tint: shade(pattern.tint, isWest ? NORTH_BRIGHTNESS : WEST_BRIGHTNESS),
    plane: { facing: isWest ? 'south' : 'east', offset: run.start + run.length - TILE_RADIUS },
  };
};

const coverCorner = (run: WallRun, crossingRuns: readonly WallRun[], thickness: number): WallRun => {
  const hasCorner = crossingRuns.some(({ line, start }) => line === run.start && start === run.line);
  return hasCorner ? { ...run, start: run.start - thickness, length: run.length + thickness } : run;
};

const hasOuterCorner = (run: WallRun, crossingRuns: readonly WallRun[]): boolean =>
  crossingRuns.some(({ length, line, start }) => line === run.start + run.length && start + length === run.line);

export const splitAtDoor = (run: WallRun, entrance: Entrance | undefined): readonly WallRun[] => {
  if (entrance?.side !== run.side) return [run];
  const { height, x, y } = entrance;
  const [line, door] = run.side === 'west' ? [x, y] : [y, x];
  if (line !== run.line - 1 || door < run.start || door >= run.start + run.length) return [run];
  return [
    { ...run, length: door - run.start },
    { ...run, start: door, length: 1, bottom: height + DOOR_HEIGHT },
    { ...run, start: door + 1, length: run.start + run.length - door - 1 },
  ].filter(({ length }) => length > 0);
};

export const buildWallSurfaces = (floorPlan: FloorPlan, style: WallStyle): readonly Surface[] => {
  const top = findWallTop(floorPlan);
  const westRuns = findWallRuns(floorPlan, 'west', style.shownFloor);
  const northRuns = findWallRuns(floorPlan, 'north', style.shownFloor);
  return [
    ...northRuns.map((run) => buildCap(coverCorner(run, westRuns, style.thickness), top, style)),
    ...westRuns.map((run) => buildCap(run, top, style)),
    ...northRuns.filter((run) => !hasOuterCorner(run, westRuns)).map((run) => buildEnd(run, top, style)),
    ...westRuns.filter((run) => !hasOuterCorner(run, northRuns)).map((run) => buildEnd(run, top, style)),
    ...[...northRuns, ...westRuns]
      .flatMap((run) => splitAtDoor(run, style.entrance))
      .map((part) => buildFace(part, top, style.pattern)),
  ];
};
