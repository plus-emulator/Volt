import type { FloorPlan, Tile } from '@volt/world';

type Heading = 'east' | 'south' | 'west' | 'north';

const STEPS: Readonly<Record<Heading, Tile>> = {
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
  north: { x: 0, y: -1 },
};

const RIGHT_TURN: Readonly<Record<Heading, Heading>> = { east: 'south', south: 'west', west: 'north', north: 'east' };
const LEFT_TURN: Readonly<Record<Heading, Heading>> = { east: 'north', south: 'east', west: 'south', north: 'west' };

export interface OutlineSide {
  readonly heading: Heading;
  readonly start: Tile;
  readonly length: number;
  readonly hasInnerStart: boolean;
  readonly hasInnerEnd: boolean;
}

interface FloorBounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const move = ({ x, y }: Tile, heading: Heading, distance = 1): Tile => ({
  x: x + STEPS[heading].x * distance,
  y: y + STEPS[heading].y * distance,
});

const isSameTile = (first: Tile, second: Tile): boolean => first.x === second.x && first.y === second.y;

const measureBounds = (floorPlan: FloorPlan): FloorBounds => {
  const bounds = { left: floorPlan.width, right: -1, top: floorPlan.length, bottom: -1 };
  for (let y = 0; y < floorPlan.length; y += 1) {
    for (let x = 0; x < floorPlan.width; x += 1) {
      if (floorPlan.heightAt({ x, y }) === undefined) continue;
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = y;
    }
  }
  return bounds;
};

const findCorner = (floorPlan: FloorPlan, { bottom, left, top }: FloorBounds): Tile | undefined => {
  for (let y = top; y <= bottom; y += 1) {
    if (floorPlan.heightAt({ x: left, y }) !== undefined) return { x: left, y: y - 1 };
  }
  return undefined;
};

const followSide = (
  floorPlan: FloorPlan,
  { hasInnerStart, heading, start }: Omit<OutlineSide, 'length' | 'hasInnerEnd'>,
): OutlineSide => {
  let length = 1;
  let ahead = move(start, heading);
  while (
    floorPlan.heightAt(ahead) === undefined &&
    floorPlan.heightAt(move(ahead, RIGHT_TURN[heading])) !== undefined
  ) {
    length += 1;
    ahead = move(ahead, heading);
  }
  return { heading, start, length, hasInnerStart, hasInnerEnd: floorPlan.heightAt(ahead) !== undefined };
};

const findNextSide = ({ hasInnerEnd, heading, length, start }: OutlineSide) => ({
  hasInnerStart: hasInnerEnd,
  heading: hasInnerEnd ? LEFT_TURN[heading] : RIGHT_TURN[heading],
  start: hasInnerEnd ? move(start, heading, length - 1) : move(move(start, heading, length), RIGHT_TURN[heading]),
});

const traceOutline = (floorPlan: FloorPlan, corner: Tile): readonly OutlineSide[] => {
  const firstSide = followSide(floorPlan, { heading: 'east', start: corner, hasInnerStart: false });
  const sides = [firstSide];
  let next = findNextSide(firstSide);
  while (next.heading !== 'east' || !isSameTile(next.start, corner)) {
    const side = followSide(floorPlan, next);
    sides.push(side);
    next = findNextSide(side);
  }
  return sides;
};

const isOutside = ({ bottom, left, right, top }: FloorBounds, { x, y }: Tile): boolean =>
  x < left || x > right || y < top || y > bottom;

const isPocket = (sides: readonly OutlineSide[]): boolean => {
  let depth = 0;
  return sides.some(({ hasInnerEnd }) => {
    depth = hasInnerEnd ? depth + 1 : Math.max(depth - 1, 0);
    return depth > 1;
  });
};

export const findWalledSides = (floorPlan: FloorPlan): readonly OutlineSide[] => {
  const bounds = measureBounds(floorPlan);
  const corner = findCorner(floorPlan, bounds);
  if (!corner) return [];
  const walledSides: OutlineSide[] = [];
  let innerSides: OutlineSide[] = [];
  const leaveInside = (): void => {
    if (!isPocket(innerSides)) walledSides.push(...innerSides);
    innerSides = [];
  };
  for (const side of traceOutline(floorPlan, corner)) {
    if (isOutside(bounds, side.start)) {
      leaveInside();
      walledSides.push(side);
    } else {
      innerSides.push(side);
    }
  }
  leaveInside();
  return walledSides;
};
