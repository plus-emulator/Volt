import type { FloorPlan, Tile } from '@volt/world';

const WALL_HEIGHT = 3.6;

export type WallSide = 'west' | 'north';

export interface WallRun {
  readonly side: WallSide;
  readonly line: number;
  readonly start: number;
  readonly length: number;
  readonly bottom: number;
}

export const findWallTop = ({ wallBase }: FloorPlan): number => wallBase + WALL_HEIGHT;

const locateTile = (side: WallSide, line: number, along: number): Tile =>
  side === 'west' ? { x: line, y: along } : { x: along, y: line };

const findRunStart = (floorPlan: FloorPlan, along: number, side: WallSide): WallRun | undefined => {
  const lineCount = side === 'west' ? floorPlan.width : floorPlan.length;
  for (let line = 0; line < lineCount; line += 1) {
    const bottom = floorPlan.heightAt(locateTile(side, line, along));
    if (bottom !== undefined) return { side, line, start: along, length: 1, bottom };
  }
  return undefined;
};

const joinRuns = (first: WallRun | undefined, second: WallRun): WallRun | undefined =>
  first?.line === second.line && first.start + first.length === second.start
    ? { ...first, length: first.length + second.length, bottom: Math.min(first.bottom, second.bottom) }
    : undefined;

export const findWallRuns = (
  floorPlan: FloorPlan,
  side: WallSide,
  shownFloor: FloorPlan = floorPlan,
): readonly WallRun[] => {
  const runs: WallRun[] = [];
  const extent = side === 'west' ? floorPlan.length : floorPlan.width;
  for (let along = 0; along < extent; along += 1) {
    const run = findRunStart(floorPlan, along, side);
    if (!run || shownFloor.heightAt(locateTile(side, run.line, along)) === undefined) continue;
    const joinedRun = joinRuns(runs.at(-1), run);
    if (joinedRun) runs.pop();
    runs.push(joinedRun ?? run);
  }
  return runs;
};
