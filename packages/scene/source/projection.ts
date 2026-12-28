import type { Position, Tile } from '@volt/world';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export const TILE_HALF_WIDTH = 32;
export const TILE_HALF_HEIGHT = 16;
export const HEIGHT_UNIT = 32;

const CAMERA_TILT = Math.PI / 360;
export const DEPTH_PER_TILE = Math.SQRT1_2;
const DEPTH_PER_HEIGHT = 0.2 + Math.sin(CAMERA_TILT) * Math.sqrt(2 / 3);

export const projectVector = (x: number, y: number, z: number): Point => ({
  x: (x - y) * TILE_HALF_WIDTH,
  y: (x + y) * TILE_HALF_HEIGHT - z * HEIGHT_UNIT,
});

export const projectPosition = ({ x, y, z }: Position): Point => projectVector(x, y, z);

export const measureDepth = ({ x, y, z }: Position): number => -((x + y) * DEPTH_PER_TILE + z * DEPTH_PER_HEIGHT);

export const unprojectPoint = ({ x, y }: Point, z: number): Tile => {
  const across = x / TILE_HALF_WIDTH;
  const down = (y + z * HEIGHT_UNIT) / TILE_HALF_HEIGHT;
  return { x: Math.round((down + across) / 2), y: Math.round((down - across) / 2) };
};
