import type { FloorFurniture, Posture, Tile } from '@volt/world';
import { type Point, unprojectPoint } from '../projection.ts';
import { isOnFurniture } from './footprint.ts';
import type { FurnitureSize } from './furniture-art.ts';

const SEAT_DEPTH = 0.5;

interface Seat {
  readonly size: FurnitureSize;
  readonly posture: Posture;
}

export const findSeatTile = (furniture: FloorFurniture, { posture, size }: Seat, point: Point): Tile | undefined => {
  const seatHeight = furniture.position.z + size.height - (posture === 'sit' ? SEAT_DEPTH : 0);
  const tile = unprojectPoint(point, seatHeight);
  return isOnFurniture(tile, furniture, size) ? tile : undefined;
};
