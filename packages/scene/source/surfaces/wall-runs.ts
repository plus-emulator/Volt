import type { FloorPlan, Tile } from '@volt/world';
import { findWalledSides, type OutlineSide } from './room-outline.ts';

export type WallSide = 'west' | 'north';

export interface WallRun {
  readonly side: WallSide;
  readonly line: number;
  readonly start: number;
  readonly length: number;
  readonly bottom: number;
  readonly hasOpenEnd: boolean;
}

type WallLine = Omit<WallRun, 'bottom'>;

const locateTile = (side: WallSide, line: number, along: number): Tile =>
  side === 'west' ? { x: line, y: along } : { x: along, y: line };

const readWall = ({ hasInnerEnd, hasInnerStart, heading, length, start }: OutlineSide): readonly WallLine[] => {
  if (heading === 'east') {
    return [{ side: 'north', line: start.y + 1, start: start.x, length, hasOpenEnd: !hasInnerEnd }];
  }
  if (heading !== 'north') return [];
  return [{ side: 'west', line: start.x + 1, start: start.y - length + 1, length, hasOpenEnd: !hasInnerStart }];
};

const splitAtHidden = (wall: WallLine, shownFloor: FloorPlan): readonly WallLine[] => {
  const parts: WallLine[] = [];
  const end = wall.start + wall.length;
  let start = wall.start;
  for (let along = start; along <= end; along += 1) {
    if (along < end && shownFloor.heightAt(locateTile(wall.side, wall.line, along)) !== undefined) continue;
    if (along > start) {
      parts.push({ ...wall, start, length: along - start, hasOpenEnd: along < end || wall.hasOpenEnd });
    }
    start = along + 1;
  }
  return parts;
};

const findBottom = (floorPlan: FloorPlan, { length, line, side, start }: WallLine): number => {
  let bottom = Number.POSITIVE_INFINITY;
  for (let along = start; along < start + length; along += 1) {
    bottom = Math.min(bottom, floorPlan.heightAt(locateTile(side, line, along)) ?? bottom);
  }
  return bottom;
};

export const findWallRuns = (floorPlan: FloorPlan, shownFloor: FloorPlan = floorPlan): readonly WallRun[] => {
  const walls = findWalledSides(floorPlan).flatMap(readWall);
  const shownWalls = shownFloor === floorPlan ? walls : walls.flatMap((wall) => splitAtHidden(wall, shownFloor));
  return shownWalls
    .map((wall) => ({ ...wall, bottom: findBottom(floorPlan, wall) }))
    .filter(({ bottom }) => bottom < floorPlan.wallTop);
};
