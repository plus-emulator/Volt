import type { Avatar, AvatarPlacement } from './avatar.ts';
import { FloorPlan, type Tile } from './floor-plan.ts';
import type { FloorFurniture, WallFurniture } from './furniture.ts';

export interface RoomAppearance {
  readonly floor: string;
  readonly wallpaper: string;
  readonly landscape: string;
  readonly hasHiddenWalls: boolean;
  readonly wallThickness: number;
  readonly floorThickness: number;
}

export interface Speech {
  readonly speaker: Avatar;
  readonly text: string;
  readonly volume: 'whisper' | 'talk' | 'shout';
  readonly gesture: number;
}

export type RoomChange =
  | { readonly kind: 'cleared' }
  | { readonly kind: 'entered' }
  | { readonly kind: 'surfaces' }
  | { readonly kind: 'floorFurniture'; readonly id: number }
  | { readonly kind: 'wallFurniture'; readonly id: number }
  | { readonly kind: 'avatar'; readonly roomIndex: number }
  | { readonly kind: 'speech'; readonly speech: Speech };

type RoomListener = (change: RoomChange) => void;

const DEFAULT_APPEARANCE: RoomAppearance = {
  floor: '101',
  wallpaper: '101',
  landscape: '1.1',
  hasHiddenWalls: false,
  wallThickness: 0,
  floorThickness: 0,
};

export class Room {
  #floorPlan = new FloorPlan('');
  #appearance = DEFAULT_APPEARANCE;
  #entryTile: Tile | undefined;
  readonly #floorFurniture = new Map<number, FloorFurniture>();
  readonly #wallFurniture = new Map<number, WallFurniture>();
  readonly #avatars = new Map<number, Avatar>();
  readonly #listeners = new Set<RoomListener>();

  get floorPlan(): FloorPlan {
    return this.#floorPlan;
  }

  get entryTile(): Tile | undefined {
    return this.#entryTile;
  }

  get appearance(): RoomAppearance {
    return this.#appearance;
  }

  get floorFurniture(): ReadonlyMap<number, FloorFurniture> {
    return this.#floorFurniture;
  }

  get wallFurniture(): ReadonlyMap<number, WallFurniture> {
    return this.#wallFurniture;
  }

  get avatars(): ReadonlyMap<number, Avatar> {
    return this.#avatars;
  }

  subscribe(listener: RoomListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  clear(): void {
    this.#floorPlan = new FloorPlan('');
    this.#appearance = DEFAULT_APPEARANCE;
    this.#entryTile = undefined;
    this.#floorFurniture.clear();
    this.#wallFurniture.clear();
    this.#avatars.clear();
    this.#announce({ kind: 'cleared' });
  }

  finishEntry(): void {
    this.#announce({ kind: 'entered' });
  }

  markEntryTile(entryTile: Tile): void {
    this.#entryTile = entryTile;
  }

  buildFloor(heightmap: string): void {
    this.#floorPlan = new FloorPlan(heightmap);
    this.#announce({ kind: 'surfaces' });
  }

  decorate(appearance: Partial<RoomAppearance>): void {
    this.#appearance = { ...this.#appearance, ...appearance };
    this.#announce({ kind: 'surfaces' });
  }

  placeFloorFurniture(furniture: FloorFurniture): void {
    this.#floorFurniture.set(furniture.id, furniture);
    this.#announce({ kind: 'floorFurniture', id: furniture.id });
  }

  changeFloorFurnitureState(id: number, state: string): void {
    const furniture = this.#floorFurniture.get(id);
    if (furniture) this.placeFloorFurniture({ ...furniture, state });
  }

  removeFloorFurniture(id: number): void {
    if (this.#floorFurniture.delete(id)) this.#announce({ kind: 'floorFurniture', id });
  }

  placeWallFurniture(furniture: WallFurniture): void {
    this.#wallFurniture.set(furniture.id, furniture);
    this.#announce({ kind: 'wallFurniture', id: furniture.id });
  }

  removeWallFurniture(id: number): void {
    if (this.#wallFurniture.delete(id)) this.#announce({ kind: 'wallFurniture', id });
  }

  addAvatar(avatar: Avatar): void {
    this.#avatars.set(avatar.roomIndex, avatar);
    this.#announce({ kind: 'avatar', roomIndex: avatar.roomIndex });
  }

  moveAvatar(roomIndex: number, placement: AvatarPlacement): void {
    const avatar = this.#avatars.get(roomIndex);
    if (avatar) this.addAvatar({ ...avatar, ...placement });
  }

  removeAvatar(roomIndex: number): void {
    if (this.#avatars.delete(roomIndex)) this.#announce({ kind: 'avatar', roomIndex });
  }

  speak(roomIndex: number, speech: Omit<Speech, 'speaker'>): void {
    const speaker = this.#avatars.get(roomIndex);
    if (speaker) this.#announce({ kind: 'speech', speech: { ...speech, speaker } });
  }

  #announce(change: RoomChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
