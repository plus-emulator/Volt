import type { FloorPlan, Room, Tile } from '@volt/world';
import { buildFloorSurfaces, buildTile } from './floor-surfaces.ts';
import type { MarkedArea } from './marked-area.ts';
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

export const buildSurfaces = (room: Room, patterns: SurfacePatterns, markedArea?: MarkedArea): RoomSurfaces => {
  const { appearance, entryTile, floorPlan, shownFloor } = room;
  const floorPattern = patterns.floors.get(appearance.floor) ?? PLAIN_PATTERN;
  const floorThickness = measureThickness(appearance.floorThickness);
  const entrance = findEntrance(entryTile, floorPlan);
  const wallStyle = {
    pattern: patterns.walls.get(appearance.wallpaper) ?? PLAIN_PATTERN,
    thickness: measureThickness(appearance.wallThickness),
    floorThickness,
    entrance,
    shownFloor,
  };
  const shownEntrance = findEntrance(entryTile, shownFloor);
  const leaveEntrance = (plan: FloorPlan): FloorPlan => (entryTile ? plan.withoutTile(entryTile) : plan);
  return {
    doorway: shownEntrance ? [buildTile(shownEntrance, shownEntrance.height, floorPattern)] : [],
    interior: [
      ...(appearance.hasHiddenWalls ? [] : buildWallSurfaces(leaveEntrance(floorPlan), wallStyle)),
      ...buildFloorSurfaces(leaveEntrance(shownFloor), {
        pattern: floorPattern,
        thickness: floorThickness,
        markedArea,
      }),
    ],
  };
};
