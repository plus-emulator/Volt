import { projectPosition } from '@volt/scene';
import type { Position } from '@volt/world';
import type { RoomCanvas } from './room-canvas.ts';

const TILE_STEP = projectPosition({ x: 1, y: 0, z: 0 });

export const findStagePosition = (canvas: RoomCanvas, spot: Pick<MouseEvent, 'offsetX' | 'offsetY'>): Position => {
  const { x, y } = canvas.locatePointer(spot);
  const across = x / TILE_STEP.x;
  const down = y / TILE_STEP.y;
  return { x: (down + across) / 2, y: (down - across) / 2, z: 0 };
};
