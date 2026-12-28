import type { FloorPlan, Tile } from '@volt/world';
import { HEIGHT_UNIT, projectVector } from '../projection.ts';
import { PIXELS_PER_TILE, type Surface, shade, TILE_RADIUS } from './surface.ts';
import { type Pattern, PLAIN_PATTERN } from './surface-patterns.ts';

const WALL_HEIGHT = 3.6;
const DOOR_HEIGHT = 85 / HEIGHT_UNIT;
const WEST_BRIGHTNESS = 0xcc;
const NORTH_BRIGHTNESS = 0xff;
const TOP_BRIGHTNESS = 0x99;

type WallSide = 'west' | 'north';

interface WallRun {
  readonly side: WallSide;
  readonly line: number;
  readonly start: number;
  readonly length: number;
  readonly bottom: number;
}

interface WallStyle {
  readonly pattern: Pattern;
  readonly thickness: number;
  readonly floorThickness: number;
  readonly entryTile: Tile | undefined;
}

const locateTile = (side: WallSide, line: number, along: number): Tile =>
  side === 'west' ? { x: line, y: along } : { x: along, y: line };

const findRunStart = (floorPlan: FloorPlan, along: number, side: WallSide): WallRun | undefined => {
  const lineCount = side === 'west' ? floorPlan.width : floorPlan.length;
  for (let line = 0; line < lineCount; line += 1) {
    const { x, y } = locateTile(side, line, along);
    const bottom = floorPlan.heightAt(x, y);
    if (bottom !== undefined) return { side, line, start: along, length: 1, bottom };
  }
  return undefined;
};

const joinRuns = (first: WallRun | undefined, second: WallRun): WallRun | undefined =>
  first?.line === second.line && first.start + first.length === second.start
    ? { ...first, length: first.length + second.length, bottom: Math.min(first.bottom, second.bottom) }
    : undefined;

const findWallRuns = (floorPlan: FloorPlan, side: WallSide): readonly WallRun[] => {
  const runs: WallRun[] = [];
  const extent = side === 'west' ? floorPlan.length : floorPlan.width;
  for (let along = 0; along < extent; along += 1) {
    const run = findRunStart(floorPlan, along, side);
    if (!run) continue;
    const joinedRun = joinRuns(runs.at(-1), run);
    if (joinedRun) runs.pop();
    runs.push(joinedRun ?? run);
  }
  return runs;
};

const buildFace = ({ bottom, length, line, side, start }: WallRun, top: number, { frame, tint }: Pattern): Surface => {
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
  };
};

const buildCap = (run: WallRun, top: number, { pattern, thickness }: WallStyle): Surface => ({
  ...buildFace(run, top, { frame: undefined, tint: pattern.tint }),
  down: run.side === 'west' ? projectVector(-thickness, 0, 0) : projectVector(0, -thickness, 0),
  tint: shade(pattern.tint, TOP_BRIGHTNESS),
});

const buildEnd = (run: WallRun, top: number, { floorThickness, pattern, thickness }: WallStyle): Surface => {
  const isWest = run.side === 'west';
  const face = buildFace({ ...run, bottom: run.bottom - floorThickness }, top, PLAIN_PATTERN);
  return {
    ...face,
    origin: isWest ? face.origin : { x: face.origin.x + face.across.x, y: face.origin.y + face.across.y },
    across: isWest ? projectVector(-thickness, 0, 0) : projectVector(0, -thickness, 0),
    tint: shade(pattern.tint, isWest ? NORTH_BRIGHTNESS : WEST_BRIGHTNESS),
  };
};

const coverCorner = (run: WallRun, crossingRuns: readonly WallRun[], thickness: number): WallRun => {
  const hasCorner = crossingRuns.some(({ line, start }) => line === run.start && start === run.line);
  return hasCorner ? { ...run, start: run.start - thickness, length: run.length + thickness } : run;
};

const splitAtDoor = (run: WallRun, entryTile: Tile | undefined): readonly WallRun[] => {
  const hasDoor =
    run.side === 'west' &&
    entryTile?.x === run.line - 1 &&
    entryTile.y >= run.start &&
    entryTile.y < run.start + run.length;
  if (!hasDoor) return [run];
  const door = entryTile.y;
  return [
    { ...run, length: door - run.start },
    { ...run, start: door, length: 1, bottom: run.bottom + DOOR_HEIGHT },
    { ...run, start: door + 1, length: run.start + run.length - door - 1 },
  ].filter(({ length }) => length > 0);
};

export const buildWallSurfaces = (floorPlan: FloorPlan, style: WallStyle): readonly Surface[] => {
  const top = floorPlan.highestTile + WALL_HEIGHT;
  const westRuns = findWallRuns(floorPlan, 'west');
  const northRuns = findWallRuns(floorPlan, 'north');
  return [
    ...northRuns.map((run) => buildCap(coverCorner(run, westRuns, style.thickness), top, style)),
    ...westRuns.map((run) => buildCap(run, top, style)),
    ...[...northRuns, ...westRuns].flatMap((run) => [
      buildEnd(run, top, style),
      ...splitAtDoor(run, style.entryTile).map((part) => buildFace(part, top, style.pattern)),
    ]),
  ];
};
