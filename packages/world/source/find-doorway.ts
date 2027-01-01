import type { FloorPlan, Tile } from './floor-plan.ts';

export interface Doorway extends Tile {
  readonly side: 'west' | 'north';
}

const isAtCorner = ({ length, width }: FloorPlan, { x, y }: Tile): boolean =>
  (x === 0 || x === width - 1) && (y === 0 || y === length - 1);

export const findDoorway = (floorPlan: FloorPlan, { x, y }: Tile): Doorway | undefined => {
  const hasFloor = (across: number, down: number): boolean =>
    floorPlan.heightAt({ x: x + across, y: y + down }) !== undefined;
  if (!hasFloor(0, 0) || isAtCorner(floorPlan, { x, y })) return undefined;
  if (hasFloor(0, -1) || hasFloor(-1, 0)) return undefined;
  if (!hasFloor(1, 0)) return { x, y, side: 'north' };
  return hasFloor(0, 1) ? undefined : { x, y, side: 'west' };
};
