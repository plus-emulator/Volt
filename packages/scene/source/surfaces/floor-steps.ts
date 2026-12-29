import type { FloorPlan, Tile } from '@volt/world';

export const STEPS_PER_TILE = 4;
const LAST_STEP = STEPS_PER_TILE - 1;
const VOID = Number.NEGATIVE_INFINITY;

export interface FloorSteps {
  readonly width: number;
  readonly length: number;
  readonly heightAt: (x: number, y: number) => number | undefined;
}

const findRaisedCorners = (floorPlan: FloorPlan, { x, y }: Tile, height: number): readonly boolean[] => {
  const isHigher = (across: number, down: number): boolean =>
    floorPlan.heightAt({ x: x + across, y: y + down }) === height + 1;
  const corners = [-1, 1].flatMap((down) =>
    [-1, 1].map((across) => isHigher(across, down) || isHigher(across, 0) || isHigher(0, down)),
  );
  return corners.every(Boolean) ? [] : corners;
};

const blend = (start: number, end: number, step: number): number =>
  (start * (LAST_STEP - step) + end * step) / LAST_STEP;

const measureRise = (corners: readonly boolean[], across: number, down: number): number => {
  const isInside = across % LAST_STEP !== 0 && down % LAST_STEP !== 0;
  if (isInside) return corners[Math.round(down / LAST_STEP) * 2 + Math.round(across / LAST_STEP)] ? 2 : 1;
  const [topLeft = 0, topRight = 0, bottomLeft = 0, bottomRight = 0] = corners.map(
    (isRaised) => Number(isRaised) * LAST_STEP,
  );
  return blend(blend(topLeft, topRight, across), blend(bottomLeft, bottomRight, across), down);
};

const FLAT_RISES: readonly number[] = Array.from({ length: STEPS_PER_TILE ** 2 }, () => 0);

const measureRises = (corners: readonly boolean[]): readonly number[] =>
  corners.includes(true)
    ? Array.from(
        { length: STEPS_PER_TILE ** 2 },
        (_rise, step) =>
          measureRise(corners, step % STEPS_PER_TILE, Math.floor(step / STEPS_PER_TILE)) / STEPS_PER_TILE,
      )
    : FLAT_RISES;

export const buildFloorSteps = (floorPlan: FloorPlan): FloorSteps => {
  const width = floorPlan.width * STEPS_PER_TILE;
  const length = floorPlan.length * STEPS_PER_TILE;
  const heights = new Float32Array(width * length).fill(VOID);
  for (let tileNumber = 0; tileNumber < floorPlan.width * floorPlan.length; tileNumber += 1) {
    const tile = { x: tileNumber % floorPlan.width, y: Math.floor(tileNumber / floorPlan.width) };
    const height = floorPlan.heightAt(tile);
    if (height === undefined) continue;
    const start = (tile.y * width + tile.x) * STEPS_PER_TILE;
    for (const [step, rise] of measureRises(findRaisedCorners(floorPlan, tile, height)).entries()) {
      heights[start + Math.floor(step / STEPS_PER_TILE) * width + (step % STEPS_PER_TILE)] = height + rise;
    }
  }
  return {
    width,
    length,
    heightAt: (x, y) => {
      const height = heights[y * width + x];
      return height === VOID ? undefined : height;
    },
  };
};
