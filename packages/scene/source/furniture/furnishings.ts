import { type Backdrop, type FurnitureReference, readBackdrop, type Room, type RoomChange } from '@volt/world';
import type { SpriteOwner } from '../sprite.ts';
import type { FurnitureArt } from './furniture-art.ts';
import { FurnitureDisplay, type FurnitureLookLoader, type PictureLoader } from './furniture-display.ts';
import { FurnitureSounds } from './furniture-sounds.ts';
import { hangFurniture } from './hang-furniture.ts';

export interface FurnitureArtSource {
  readonly loadFurnitureLook: FurnitureLookLoader;
  readonly loadPicture: PictureLoader;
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

  constructor({ artSource, onFloorChange, onWallChange, room }: FurnishingOptions) {
    this.#room = room;
    const { loadFurnitureLook: loadLook, loadPicture } = artSource;
    const options = { loadLook, loadPicture, onStateChange: this.sounds.follow };
    this.floor = new FurnitureDisplay({
      ...options,
      onChange: onFloorChange,
      kind: 'floor',
      findFurniture: (id) => room.floorFurniture.get(id),
    });
    this.wall = new FurnitureDisplay({
      ...options,
      onChange: onWallChange,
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

  update(now: number): boolean {
    const hasFloorChanged = this.floor.update(now);
    return this.wall.update(now) || hasFloorChanged;
  }

  #rehang(): void {
    for (const id of this.#room.wallFurniture.keys()) void this.wall.follow(id);
  }
}
