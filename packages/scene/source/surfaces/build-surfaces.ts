import type { Room } from '@volt/world';
import { buildFloorSurfaces, buildTile } from './floor-surfaces.ts';
import { measureThickness, type Surface } from './surface.ts';
import { PLAIN_PATTERN, type SurfacePatterns } from './surface-patterns.ts';
import { buildWallSurfaces } from './wall-surfaces.ts';

export interface RoomSurfaces {
  readonly doorway: readonly Surface[];
  readonly interior: readonly Surface[];
}

export const buildSurfaces = ({ appearance, entryTile, floorPlan }: Room, patterns: SurfacePatterns): RoomSurfaces => {
  const floorPattern = patterns.floors.get(appearance.floor) ?? PLAIN_PATTERN;
  const floorThickness = measureThickness(appearance.floorThickness);
  const wallStyle = {
    pattern: patterns.walls.get(appearance.wallpaper) ?? PLAIN_PATTERN,
    thickness: measureThickness(appearance.wallThickness),
    floorThickness,
    entryTile,
  };
  const entryHeight = entryTile && floorPlan.heightAt(entryTile.x, entryTile.y);
  const interiorFloor = entryTile ? floorPlan.withoutTile(entryTile) : floorPlan;
  return {
    doorway: entryTile && entryHeight !== undefined ? [buildTile(entryTile, entryHeight, floorPattern)] : [],
    interior: [
      ...(appearance.hasHiddenWalls ? [] : buildWallSurfaces(interiorFloor, wallStyle)),
      ...buildFloorSurfaces(interiorFloor, floorPattern, floorThickness),
    ],
  };
};
