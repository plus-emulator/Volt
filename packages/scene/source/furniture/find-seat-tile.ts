import type { FloorFurniture, Posture, Tile } from '@volt/world';
import { type Point, unprojectPoint } from '../projection.ts';
import { isOnFurniture } from './footprint.ts';
import type { FurnitureSize } from './furniture-art.ts';

const SEAT_DEPTH = 0.5;

interface Seat {
  readonly size: FurnitureSize;
  readonly posture: Posture;
}

export const measureSeatHeight = ({ position }: FloorFurniture, { posture, size }: Seat): number =>
  position.z + size.height - (posture === 'sit' ? SEAT_DEPTH : 0);

export const findSeatTile = (furniture: FloorFurniture, seat: Seat, point: Point): Tile | undefined => {
  const tile = unprojectPoint(point, measureSeatHeight(furniture, seat));
  return isOnFurniture(tile, furniture, seat.size) ? tile : undefined;
};
