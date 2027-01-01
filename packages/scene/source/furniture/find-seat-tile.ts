import type { Tile } from '@volt/world';
import { type Point, unprojectPoint } from '../projection.ts';
import { isOnFurniture } from './footprint.ts';
import type { LookedFurniture } from './play-furniture.ts';

const SEAT_DEPTH = 0.5;

export const measureSeatHeight = ({ furniture, look: { art, posture } }: LookedFurniture): number | undefined =>
  posture && furniture.position.z + art.size.height - (posture === 'sit' ? SEAT_DEPTH : 0);

export const findSeatTile = (looked: LookedFurniture, point: Point): Tile | undefined => {
  const height = measureSeatHeight(looked);
  const tile = height === undefined ? undefined : unprojectPoint(point, height);
  return tile && isOnFurniture(tile, looked.furniture, looked.look.art.size) ? tile : undefined;
};
