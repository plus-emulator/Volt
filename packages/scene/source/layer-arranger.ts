import type { Position, Room } from '@volt/world';
import type { CastMember } from './avatar/avatar-cast.ts';
import { DepthOrder } from './depth-order.ts';
import { DEPTH_PER_TILE } from './projection.ts';
import type { Sprite } from './sprite.ts';
import type { RoomSurfaces } from './surfaces/build-surfaces.ts';
import type { SceneLayer } from './surfaces/surface.ts';

interface SceneParts extends Pick<SceneLayer, 'windowViews'> {
  readonly surfaces: RoomSurfaces;
  readonly furnishings: readonly Sprite[];
  readonly avatars: Iterable<CastMember>;
}

const DOORSTEP = 0.5;
const BEHIND_ROOM_DEPTH = 2000 * DEPTH_PER_TILE;

const isInDoorway = ({ appearance, entryTile }: Room, { x, y }: Position): boolean =>
  !appearance.hasHiddenWalls && entryTile?.y === Math.round(y) && x < entryTile.x + DOORSTEP;

export class LayerArranger {
  readonly #behind = new DepthOrder();
  readonly #inDoorway = new DepthOrder();
  readonly #inside = new DepthOrder();

  arrange(
    room: Room,
    { avatars, furnishings, surfaces: { doorway, interior }, windowViews }: SceneParts,
  ): readonly SceneLayer[] {
    const behind: Sprite[] = [];
    const inDoorway: Sprite[] = [];
    const inside: Sprite[] = [];
    for (const sprite of furnishings) (sprite.depth > BEHIND_ROOM_DEPTH ? behind : inside).push(sprite);
    for (const { position, sprites } of avatars) (isInDoorway(room, position) ? inDoorway : inside).push(...sprites);
    return [
      { surfaces: [], windowViews: undefined, sprites: this.#behind.arrange(behind) },
      { surfaces: doorway, windowViews: undefined, sprites: this.#inDoorway.arrange(inDoorway) },
      { surfaces: interior, windowViews, sprites: this.#inside.arrange(inside) },
    ];
  }
}
