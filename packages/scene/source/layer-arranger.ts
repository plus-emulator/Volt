import type { Position, Room } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import { DepthOrder } from './depth-order.ts';
import type { DressedFurniture } from './furniture/dressed-furniture.ts';
import { DEPTH_PER_TILE } from './projection.ts';
import type { Sprite } from './sprite.ts';
import type { RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { SceneLayer, SpriteRun } from './surfaces/surface.ts';

interface SceneParts extends Pick<SceneLayer, 'windowViews'> {
  readonly surfaces: RoomSurfaces;
  readonly furniture: DressedFurniture;
  readonly tileMarks: readonly Sprite[];
  readonly avatars: Iterable<CastMember>;
}

const DOORSTEP = 0.5;
const BEHIND_ROOM_DEPTH = 2000 * DEPTH_PER_TILE;

const isInDoorway = ({ appearance, entryTile }: Room, { x, y }: Position): boolean =>
  !appearance.hasHiddenWalls && entryTile?.y === Math.round(y) && x < entryTile.x + DOORSTEP;

const countBehindRoom = (sprites: readonly Sprite[]): number => {
  const count = sprites.findIndex(({ depth }) => depth <= BEHIND_ROOM_DEPTH);
  return count < 0 ? sprites.length : count;
};

const listRun = (sprites: readonly Sprite[], start = 0, end = sprites.length): SpriteRun => ({ sprites, start, end });

const mergeByDepth = (
  furniture: DressedFurniture,
  movingSprites: readonly Sprite[],
  { end, start }: Pick<SpriteRun, 'start' | 'end'>,
): readonly SpriteRun[] => {
  const runs: SpriteRun[] = [];
  let furnitureCount = start;
  let movingCount = 0;
  for (const [place, { depth }] of movingSprites.entries()) {
    const behindCount = furniture.countBehind(depth, furnitureCount);
    if (behindCount === furnitureCount) continue;
    runs.push(listRun(movingSprites, movingCount, place), listRun(furniture.sprites, furnitureCount, behindCount));
    furnitureCount = behindCount;
    movingCount = place;
  }
  return [...runs, listRun(movingSprites, movingCount), listRun(furniture.sprites, furnitureCount, end)];
};

export class LayerArranger {
  readonly #movingOrder = new DepthOrder();

  arrange(
    room: Room,
    { avatars, furniture, surfaces: { doorway, interior }, tileMarks, windowViews }: SceneParts,
  ): readonly SceneLayer[] {
    const inDoorway: Sprite[] = [];
    const inRoom = [...tileMarks];
    for (const { position, sprites } of avatars) (isInDoorway(room, position) ? inDoorway : inRoom).push(...sprites);
    const movingSprites = this.#movingOrder.arrange(inRoom);
    const movingCount = countBehindRoom(movingSprites);
    const furnitureCount = countBehindRoom(furniture.sprites);
    const behindRoom = { start: 0, end: furnitureCount };
    const inFront = { start: furnitureCount, end: furniture.sprites.length };
    return [
      {
        surfaces: [],
        windowViews: undefined,
        spriteRuns: mergeByDepth(furniture, movingSprites.slice(0, movingCount), behindRoom),
      },
      { surfaces: doorway, windowViews: undefined, spriteRuns: [listRun(new DepthOrder().arrange(inDoorway))] },
      {
        surfaces: interior,
        windowViews,
        spriteRuns: mergeByDepth(furniture, movingSprites.slice(movingCount), inFront),
      },
    ];
  }
}
