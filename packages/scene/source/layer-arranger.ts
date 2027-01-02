import type { Position, Room } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import { compareDepth, countBehind, DepthOrder } from './depth-order.ts';
import type { DressedFurniture } from './furniture/dressed-furniture.ts';
import { DEPTH_PER_TILE } from './projection.ts';
import type { Sprite } from './sprite.ts';
import type { RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { SceneLayer, SpriteRun } from './surfaces/surface.ts';

interface SceneParts extends Pick<SceneLayer, 'windowViews'> {
  readonly surfaces: RoomSurfaces;
  readonly furniture: DressedFurniture['sorted'];
  readonly tileMarks: readonly Sprite[];
  readonly avatars: readonly CastMember[];
}

interface ArrangedParts extends Pick<Room, 'appearance' | 'doorway'>, Pick<SceneParts, 'tileMarks'> {
  readonly moveCount: number;
  readonly avatarSprites: readonly (readonly Sprite[])[];
}

type LayerRuns = readonly [
  behindRoom: readonly SpriteRun[],
  inDoorway: readonly SpriteRun[],
  inFront: readonly SpriteRun[],
];

const BEHIND_ROOM_DEPTH = 2000 * DEPTH_PER_TILE;

const isInDoorway = ({ appearance, doorway }: Room, { x, y }: Position): boolean =>
  !appearance.hasHiddenWalls && doorway?.x === Math.round(x) && doorway.y === Math.round(y);

const countBehindRoom = (sprites: readonly Sprite[]): number => {
  const count = sprites.findIndex(({ depth }) => depth <= BEHIND_ROOM_DEPTH);
  return count < 0 ? sprites.length : count;
};

const listRun = (sprites: readonly Sprite[], start = 0, end = sprites.length): SpriteRun => ({ sprites, start, end });

const mergeByDepth = (
  furnitureSprites: readonly Sprite[],
  movingSprites: readonly Sprite[],
  { end, start }: Pick<SpriteRun, 'start' | 'end'>,
): readonly SpriteRun[] => {
  const runs: SpriteRun[] = [];
  let furnitureCount = start;
  let movingCount = 0;
  for (const [place, { depth }] of movingSprites.entries()) {
    const behindCount = countBehind(furnitureSprites, depth, furnitureCount);
    if (behindCount === furnitureCount) continue;
    runs.push(listRun(movingSprites, movingCount, place), listRun(furnitureSprites, furnitureCount, behindCount));
    furnitureCount = behindCount;
    movingCount = place;
  }
  return [...runs, listRun(movingSprites, movingCount), listRun(furnitureSprites, furnitureCount, end)];
};

export class LayerArranger {
  readonly #movingOrder = new DepthOrder();
  #arranged: ArrangedParts | undefined;
  #runs: LayerRuns = [[], [], []];

  arrange(room: Room, parts: SceneParts): readonly SceneLayer[] {
    const { surfaces, windowViews } = parts;
    if (!this.#isArranged(room, parts)) {
      this.#runs = this.#arrangeRuns(room, parts);
      this.#arranged = {
        appearance: room.appearance,
        doorway: room.doorway,
        tileMarks: parts.tileMarks,
        moveCount: parts.furniture.moveCount,
        avatarSprites: parts.avatars.map(({ sprites }) => sprites),
      };
    }
    const [behindRoom, inDoorway, inFront] = this.#runs;
    return [
      { surfaces: [], windowViews: undefined, spriteRuns: behindRoom },
      { surfaces: surfaces.doorway, windowViews: undefined, spriteRuns: inDoorway },
      { surfaces: surfaces.interior, windowViews, spriteRuns: inFront },
    ];
  }

  #isArranged({ appearance, doorway }: Room, { avatars, furniture, tileMarks }: SceneParts): boolean {
    const arranged = this.#arranged;
    return (
      appearance === arranged?.appearance &&
      doorway === arranged.doorway &&
      tileMarks === arranged.tileMarks &&
      furniture.moveCount === arranged.moveCount &&
      avatars.length === arranged.avatarSprites.length &&
      avatars.every(({ sprites }, place) => sprites === arranged.avatarSprites[place])
    );
  }

  #arrangeRuns(room: Room, { avatars, furniture, tileMarks }: SceneParts): LayerRuns {
    const inDoorway: Sprite[] = [];
    const inRoom = [...tileMarks];
    for (const { position, sprites } of avatars) (isInDoorway(room, position) ? inDoorway : inRoom).push(...sprites);
    const movingSprites = this.#movingOrder.arrange(inRoom);
    const movingCount = countBehindRoom(movingSprites);
    const { sprites } = furniture;
    const count = countBehindRoom(sprites);
    return [
      mergeByDepth(sprites, movingSprites.slice(0, movingCount), { start: 0, end: count }),
      [listRun(inDoorway.toSorted(compareDepth))],
      mergeByDepth(sprites, movingSprites.slice(movingCount), { start: count, end: sprites.length }),
    ];
  }
}
