import type { Tile } from '@volt/world';
import { type Point, unprojectPoint } from '../projection.ts';
import { findNearestTile, isOnFurniture } from './footprint.ts';
import type { LookedFurniture } from './play-furniture.ts';

const SEAT_DEPTH = 0.5;

export const measureSeatHeight = ({ furniture, look: { art, posture } }: LookedFurniture): number | undefined =>
  posture && furniture.position.z + (furniture.height ?? art.size.height) - (posture === 'sit' ? SEAT_DEPTH : 0);

export const findSeatTile = (looked: LookedFurniture, point: Point): Tile | undefined => {
  const { furniture, look } = looked;
  const height = measureSeatHeight(looked);
  if (height === undefined) return undefined;
  const tile = unprojectPoint(point, height);
  if (look.posture === 'lay') return findNearestTile(tile, furniture, look.art.size);
  return isOnFurniture(tile, furniture, look.art.size) ? tile : undefined;
};
