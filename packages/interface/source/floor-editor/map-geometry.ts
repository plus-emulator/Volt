import type { Tile } from '@volt/world';

export type Zoom = 1 | 2;

interface Point {
  readonly left: number;
  readonly top: number;
}

export const MAP_MARGIN = 29;
const STEP = { across: 8, down: 4 };
const PICTURE_EDGE = { width: 18, height: 27 };

export const placeTile = ({ x, y }: Tile, floorLength: number, zoom: Zoom): Point => ({
  left: STEP.across * zoom * (x - y + floorLength - 1),
  top: STEP.down * zoom * (x + y),
});

export const measureMap = (width: number, length: number, zoom: Zoom) => {
  const { left } = placeTile({ x: width - 1, y: 0 }, length, zoom);
  const { top } = placeTile({ x: width - 1, y: length - 1 }, length, zoom);
  return { width: left + PICTURE_EDGE.width, height: top + PICTURE_EDGE.height };
};

export const locateTile = ({ left, top }: Point, floorLength: number, zoom: Zoom): Tile => {
  const across = left / (2 * STEP.across * zoom) - floorLength / 2;
  const down = top / (2 * STEP.down * zoom);
  return { x: Math.trunc(down + across), y: Math.trunc(down - across) };
};
