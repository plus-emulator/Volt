import type { Room, WallFurniture } from '@volt/world';
import { findWallTop } from '../surfaces/wall-runs.ts';
import type { PositionedFurniture } from './compose-furniture.ts';

const LEFT_WALL_ROTATION = 2;
const RIGHT_WALL_ROTATION = 4;

export const hangFurniture = (
  { id, spot, state, typeId }: WallFurniture,
  { entryTile, floorPlan, wallStepsPerTile }: Room,
): PositionedFurniture => {
  const { stepsAcross, stepsDown, side, x, y } = spot;
  const isDoor = entryTile?.x === x && entryTile.y === y;
  const top = (isDoor ? undefined : floorPlan.heightAt(spot)) ?? findWallTop(floorPlan);
  const isLeft = side === 'left';
  const slope = (isLeft ? wallStepsPerTile - stepsAcross : stepsAcross) / 2;
  const z = top - (stepsDown - slope) / wallStepsPerTile;
  return {
    id,
    typeId,
    state,
    step: undefined,
    rolledAt: undefined,
    rotation: isLeft ? LEFT_WALL_ROTATION : RIGHT_WALL_ROTATION,
    position: isLeft
      ? { x: x + 0.5, y: y + 0.5 - stepsAcross / wallStepsPerTile, z }
      : { x: x + stepsAcross / wallStepsPerTile - 0.5, y: y + 0.5, z },
  };
};
