import { type Point, projectPosition } from '@volt/scene';
import type { Position } from '@volt/world';
import type { RoomCanvas } from '../room-view/room-canvas.ts';

const TILE_STEP = projectPosition({ x: 1, y: 0, z: 0 });

export const findStagePosition = (canvas: RoomCanvas, spot: Point): Position => {
  const { x, y } = canvas.locateSpot(spot);
  const across = x / TILE_STEP.x;
  const down = y / TILE_STEP.y;
  return { x: (down + across) / 2, y: (down - across) / 2, z: 0 };
};
