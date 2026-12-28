import type { FloorPlan, Room, Tile } from '@volt/world';
import { buildFloorSurfaces, buildTile } from './floor-surfaces.ts';
import { measureThickness, type Surface } from './surface.ts';
import { PLAIN_PATTERN, type SurfacePatterns } from './surface-patterns.ts';
import { buildWallSurfaces, type Entrance } from './wall-surfaces.ts';

export interface RoomSurfaces {
  readonly doorway: readonly Surface[];
  readonly interior: readonly Surface[];
}

const findEntrance = (entryTile: Tile | undefined, floorPlan: FloorPlan): Entrance | undefined => {
  const height = entryTile && floorPlan.heightAt(entryTile);
  return entryTile && height !== undefined ? { ...entryTile, height } : undefined;
};

export const buildSurfaces = ({ appearance, entryTile, floorPlan }: Room, patterns: SurfacePatterns): RoomSurfaces => {
  const floorPattern = patterns.floors.get(appearance.floor) ?? PLAIN_PATTERN;
  const floorThickness = measureThickness(appearance.floorThickness);
  const entrance = findEntrance(entryTile, floorPlan);
  const wallStyle = {
    pattern: patterns.walls.get(appearance.wallpaper) ?? PLAIN_PATTERN,
    thickness: measureThickness(appearance.wallThickness),
    floorThickness,
    entrance,
  };
  const interiorFloor = entryTile ? floorPlan.withoutTile(entryTile) : floorPlan;
  return {
    doorway: entrance ? [buildTile(entrance, entrance.height, floorPattern)] : [],
    interior: [
      ...(appearance.hasHiddenWalls ? [] : buildWallSurfaces(interiorFloor, wallStyle)),
      ...buildFloorSurfaces(interiorFloor, floorPattern, floorThickness),
    ],
  };
};
