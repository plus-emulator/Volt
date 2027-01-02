import { type Backdrop, type FurnitureReference, readBackdrop, type Room, type RoomChange } from '@volt/world';
import type { DrawUrgency, FrameBudget } from '../frame-budget.ts';
import type { Point } from '../projection.ts';
import type { Sprite, SpriteOwner } from '../sprite.ts';
import type { PositionedFurniture } from './compose-furniture.ts';
import { FirstBuild } from './first-build.ts';
import type { FurnitureArt } from './furniture-art.ts';
import { type FurnitureChange, FurnitureDisplay, type RedrawnFurniture } from './furniture-display.ts';
import { FurnitureSounds } from './furniture-sounds.ts';
import { hangFurniture } from './hang-furniture.ts';
import type { FurnitureLookLoader, PictureLoader } from './look-loader.ts';

export interface FurnitureArtSource {
  readonly loadFurnitureLook: FurnitureLookLoader;
  readonly loadPicture: PictureLoader;
}

interface FurnishingOptions {
  readonly room: Room;
  readonly artSource: FurnitureArtSource;
  readonly onChange: () => void;
  readonly onBackdropChange: () => void;
  readonly onWallChange: () => void;
}

const hasOtherFurniture = ({ hasLostFurniture, hasNewFurniture }: FurnitureChange): boolean =>
  hasLostFurniture || hasNewFurniture;

export class Furnishings {
  readonly floor: FurnitureDisplay;
  readonly wall: FurnitureDisplay;
  readonly sounds = new FurnitureSounds();
  readonly #options: FurnishingOptions;
  readonly #firstBuild = new FirstBuild();
  #backdropFurniture: PositionedFurniture | undefined;

  constructor(furnishingOptions: FurnishingOptions) {
    this.#options = furnishingOptions;
    const { artSource, onChange, room } = furnishingOptions;
    const { loadFurnitureLook: loadLook, loadPicture } = artSource;
    const options = { loadLook, loadPicture, onChange, onStateChange: this.sounds.follow };
    this.floor = new FurnitureDisplay({
      ...options,
      kind: 'floor',
      findFurniture: (id) => room.floorFurniture.get(id),
    });
    this.wall = new FurnitureDisplay({
      ...options,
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
    return this.#backdropFurniture && readBackdrop(this.#backdropFurniture);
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

  findSprites({ id, kind }: FurnitureReference): readonly Sprite[] {
    return this[kind].findSprites(id);
  }

  findSeatHeight(owner: SpriteOwner | undefined): number | undefined {
    return owner?.kind === 'floor' ? this.floor.findSeatHeight(owner.id) : undefined;
  }

  follow(change: RoomChange): void {
    if (change.kind === 'furniture') void this[change.furniture.kind].follow(change.furniture.id);
    if (change.kind === 'floorPlan') this.#rehang();
    if (change.kind !== 'cleared') return;
    this.#firstBuild.restart();
    this.floor.clear();
    this.wall.clear();
  }

  compose(now: number, budget: FrameBudget): DrawUrgency {
    const hasChanged = [this.floor.composeChanged(now), this.wall.composeChanged(now)].includes(true);
    const portion = this.#firstBuild.isOpen ? { ...budget, mostNewPixels: Number.POSITIVE_INFINITY } : budget;
    const isComposed = this.floor.composeAdded(now, portion) && this.wall.composeAdded(now, portion);
    if (this.placedCount > 0 && this.#firstBuild.isWaiting(now, isComposed)) return 'building';
    if (hasChanged || !budget.canWait) return 'now';
    return isComposed ? 'soon' : 'later';
  }

  get placedCount(): number {
    return this.floor.placedCount + this.wall.placedCount;
  }

  update(now: number): FurnitureChange {
    const floor = this.floor.update(now);
    const wall = this.wall.update(now);
    if (this.#canChangeBackdrop(floor)) {
      this.#backdropFurniture = this.#findBackdropFurniture();
      this.#options.onBackdropChange();
    }
    if (hasOtherFurniture(wall)) this.#options.onWallChange();
    return {
      hasNewFurniture: floor.hasNewFurniture || wall.hasNewFurniture,
      hasLostFurniture: floor.hasLostFurniture || wall.hasLostFurniture,
      redrawnFurniture: [...floor.redrawnFurniture, ...wall.redrawnFurniture],
    };
  }

  #canChangeBackdrop({ hasLostFurniture, hasNewFurniture, redrawnFurniture }: FurnitureChange): boolean {
    if (hasLostFurniture) return true;
    const canChange = ({ placed: { furniture, look } }: RedrawnFurniture): boolean =>
      look.art.purpose === 'backdrop' || furniture.id === this.#backdropFurniture?.id;
    return hasNewFurniture && redrawnFurniture.some(canChange);
  }

  #findBackdropFurniture(): PositionedFurniture | undefined {
    for (const { furniture, look } of this.floor.placedFurniture) {
      if (look.art.purpose === 'backdrop') return furniture;
    }
    return undefined;
  }

  #rehang(): void {
    for (const id of this.#options.room.wallFurniture.keys()) void this.wall.follow(id);
  }
}
