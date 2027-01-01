import { type FloorPlan, LONGEST_FLOOR, type Tile } from '@volt/world';

interface LimitedTiles {
  readonly allowedTiles: readonly Tile[];
  readonly hasStoppedGrowing: boolean;
}

const MOST_TILE_STEPS = 3025;

export const limitTiles = (plan: FloorPlan, tiles: readonly Tile[], canBuildLargeFloors: boolean): LimitedTiles => {
  let { length, width } = plan;
  let hasStoppedGrowing = false;
  const canHold = (lastX: number, lastY: number): boolean =>
    Math.max(lastX, lastY) < LONGEST_FLOOR && (canBuildLargeFloors || lastX * lastY <= MOST_TILE_STEPS);
  const allowedTiles = tiles.filter(({ x, y }) => {
    const [grownWidth, grownLength] = [Math.max(width, x + 1), Math.max(length, y + 1)];
    const isGrowing = grownWidth > width || grownLength > length;
    if (!canHold(x, y)) return false;
    if (isGrowing && !canHold(grownWidth - 1, grownLength - 1)) {
      hasStoppedGrowing = true;
      return false;
    }
    [width, length] = [grownWidth, grownLength];
    return true;
  });
  return { allowedTiles, hasStoppedGrowing };
};
