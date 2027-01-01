import type { Doorway, FloorPlan, Room, RoomAppearance } from '@volt/world';
import { buildFloorSurfaces, buildTile } from './floor-surfaces.ts';
import type { MarkedArea } from './marked-area.ts';
import { measureThickness, type Surface } from './surface.ts';
import { PLAIN_PATTERN, type SurfacePatterns } from './surface-patterns.ts';
import { buildWallSurfaces, type Entrance } from './wall-surfaces.ts';

export interface RoomSurfaces {
  readonly doorway: readonly Surface[];
  readonly interior: readonly Surface[];
}

interface ShellLook {
  readonly appearance: RoomAppearance;
  readonly patterns: SurfacePatterns;
  readonly markedArea: MarkedArea | undefined;
}

const findEntrance = (doorway: Doorway | undefined, floorPlan: FloorPlan): Entrance | undefined => {
  const height = doorway && floorPlan.heightAt(doorway);
  return doorway && height !== undefined ? { ...doorway, height } : undefined;
};

export const buildSurfaces = (
  { doorway, floorPlan, shownFloor }: Room,
  { appearance, markedArea, patterns }: ShellLook,
): RoomSurfaces => {
  const floorPattern = patterns.floors.get(appearance.floor) ?? PLAIN_PATTERN;
  const floorThickness = measureThickness(appearance.floorThickness);
  const entrance = findEntrance(doorway, floorPlan);
  const wallStyle = {
    pattern: patterns.walls.get(appearance.wallpaper) ?? PLAIN_PATTERN,
    thickness: measureThickness(appearance.wallThickness),
    floorThickness,
    entrance,
    shownFloor,
  };
  const shownEntrance = findEntrance(doorway, shownFloor);
  const leaveEntrance = (plan: FloorPlan): FloorPlan => (doorway ? plan.withoutTile(doorway) : plan);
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
