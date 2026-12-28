import type { FloorFurniture, Posture, Tile } from '@volt/world';
import { type Point, unprojectPoint } from '../projection.ts';
import type { FurnitureSize } from './furniture-art.ts';

const SEAT_DEPTH = 0.5;

interface Seat {
  readonly size: FurnitureSize;
  readonly posture: Posture;
}

const isTurned = (rotation: number): boolean => rotation % 4 === 2;

export const findSeatTile = (
  { position, rotation }: FloorFurniture,
  { posture, size: { height, length, width } }: Seat,
  point: Point,
): Tile | undefined => {
  const [spanX, spanY] = isTurned(rotation) ? [length, width] : [width, length];
  const { x, y } = unprojectPoint(point, position.z + height - (posture === 'sit' ? SEAT_DEPTH : 0));
  const isInside = x >= position.x && x < position.x + spanX && y >= position.y && y < position.y + spanY;
  return isInside ? { x, y } : undefined;
};
