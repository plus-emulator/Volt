import { type FloorPlan, LONGEST_FLOOR, type Tile } from '@volt/world';

const MOST_TILE_STEPS = 3025;

export const limitTiles = (plan: FloorPlan, tiles: readonly Tile[], canBuildLargeFloors: boolean): readonly Tile[] => {
  let { length, width } = plan;
  return tiles.filter(({ x, y }) => {
    const [grownWidth, grownLength] = [Math.max(width, x + 1), Math.max(length, y + 1)];
    const isGrowing = grownWidth > width || grownLength > length;
    const tileSteps = isGrowing ? (grownWidth - 1) * (grownLength - 1) : x * y;
    if (Math.max(grownWidth, grownLength) > LONGEST_FLOOR) return false;
    if (tileSteps > MOST_TILE_STEPS && !canBuildLargeFloors) return false;
    [width, length] = [grownWidth, grownLength];
    return true;
  });
};
