import type { Room } from '@volt/world';
import { findTile } from './find-tile.ts';
import { findWalls, findWallSpot } from './furniture/find-wall-spot.ts';
import type { Point } from './projection.ts';

const SINGLE_POINT = { width: 0, length: 0, height: 0 };

export const isOnRoom = (point: Point, room: Room): boolean =>
  findTile(point, room.floorPlan) !== undefined ||
  (!room.appearance.hasHiddenWalls && findWallSpot(point, findWalls(room), SINGLE_POINT) !== undefined);
