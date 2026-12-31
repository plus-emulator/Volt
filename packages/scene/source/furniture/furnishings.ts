import { type Backdrop, type FurnitureReference, readBackdrop, type Room, type RoomChange } from '@volt/world';
import type { Bounds } from '../measure-bounds.ts';
import type { Point } from '../projection.ts';
import type { SpriteOwner } from '../sprite.ts';
import type { FurnitureArt } from './furniture-art.ts';
import {
  FurnitureDisplay,
  type FurnitureLookLoader,
  type PictureLoader,
  type RedrawnFurniture,
} from './furniture-display.ts';
import { FurnitureSounds } from './furniture-sounds.ts';
import { hangFurniture } from './hang-furniture.ts';

export interface FurnitureArtSource {
  readonly loadFurnitureLook: FurnitureLookLoader;
  readonly loadPicture: PictureLoader;
}

export interface FurnitureChange {
  readonly hasNewFurniture: boolean;
  readonly redrawnFurniture: readonly RedrawnFurniture[];
}

interface FurnishingOptions {
  readonly room: Room;
  readonly artSource: FurnitureArtSource;
  readonly onFloorChange: () => void;
  readonly onWallChange: () => void;
}

export class Furnishings {
  readonly floor: FurnitureDisplay;
  readonly wall: FurnitureDisplay;
  readonly sounds = new FurnitureSounds();
  readonly #room: Room;
  #hasNewFurniture = false;

  constructor({ artSource, onFloorChange, onWallChange, room }: FurnishingOptions) {
    this.#room = room;
    const { loadFurnitureLook: loadLook, loadPicture } = artSource;
    const options = { loadLook, loadPicture, onStateChange: this.sounds.follow };
    this.floor = new FurnitureDisplay({
      ...options,
      onChange: () => this.#announce(onFloorChange),
      kind: 'floor',
      findFurniture: (id) => room.floorFurniture.get(id),
    });
    this.wall = new FurnitureDisplay({
      ...options,
      onChange: () => this.#announce(onWallChange),
      kind: 'wall',
      findFurniture: (id) => {
        const furniture = room.wallFurniture.get(id);
        return furniture && hangFurniture(furniture, room);
      },
    });
  }

  get nextChangeAt(): number {
    return Math.min(this.floor.nextChangeAt, this.wall.nextChangeAt);
  }

  get backdrop(): Backdrop | undefined {
    const backdropFurniture = this.floor.placedFurniture.find(({ look }) => look.art.purpose === 'backdrop');
    return backdropFurniture && readBackdrop(backdropFurniture.furniture);
  }

  findArt({ id, kind }: FurnitureReference): FurnitureArt | undefined {
    return this[kind].findArt(id);
  }

  findPoint({ id, kind }: FurnitureReference): Point | undefined {
    return this[kind].findPoint(id);
  }

  findTop({ id, kind }: FurnitureReference): Point | undefined {
    return this[kind].findTop(id);
  }

  findBounds({ id, kind }: FurnitureReference): Bounds | undefined {
    return this[kind].findBounds(id);
  }

  findSeatHeight(owner: SpriteOwner | undefined): number | undefined {
    return owner?.kind === 'floor' ? this.floor.findSeatHeight(owner.id) : undefined;
  }

  follow(change: RoomChange): void {
    if (change.kind === 'furniture') void this[change.furniture.kind].follow(change.furniture.id);
    if (change.kind === 'floorPlan') this.#rehang();
    if (change.kind !== 'cleared') return;
    this.floor.clear();
    this.wall.clear();
  }

  update(now: number): FurnitureChange {
    const hasNewFurniture = this.#hasNewFurniture;
    this.#hasNewFurniture = false;
    return { hasNewFurniture, redrawnFurniture: [...this.floor.update(now), ...this.wall.update(now)] };
  }

  #announce(onChange: () => void): void {
    this.#hasNewFurniture = true;
    onChange();
  }

  #rehang(): void {
    for (const id of this.#room.wallFurniture.keys()) void this.wall.follow(id);
  }
}
