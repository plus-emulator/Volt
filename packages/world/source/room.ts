import type { Avatar, AvatarPlacement, Expression } from './avatar.ts';
import { FloorPlan, type Tile } from './floor-plan.ts';
import type { FloorFurniture, FurnitureReference, WallFurniture } from './furniture.ts';
import { StackingMap } from './stacking-map.ts';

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
  | { readonly kind: 'visit' }
  | { readonly kind: 'surfaces' }
  | { readonly kind: 'rights' }
  | { readonly kind: 'furniture'; readonly furniture: FurnitureReference }
  | { readonly kind: 'avatar'; readonly roomIndex: number }
  | { readonly kind: 'expression'; readonly roomIndex: number; readonly expression: Expression }
  | { readonly kind: 'petGesture'; readonly roomIndex: number; readonly gesture: string }
  | { readonly kind: 'speech'; readonly speech: Speech };

export type RoomRefusal = 'full' | 'banned' | 'blocked' | 'denied' | 'wrongPassword';

export interface RoomVisit {
  readonly phase: 'outside' | 'entering' | 'waitingAtDoor' | 'inside';
  readonly roomId: number;
  readonly refusal: RoomRefusal | undefined;
}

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
  #visit: RoomVisit = { phase: 'outside', roomId: 0, refusal: undefined };
  #floorPlan = new FloorPlan('');
  #stackingMap = new StackingMap(0, []);
  #appearance = DEFAULT_APPEARANCE;
  #entryTile: Tile | undefined;
  #canBuild = false;
  #wallStepsPerTile = 0;
  readonly #floorFurniture = new Map<number, FloorFurniture>();
  readonly #wallFurniture = new Map<number, WallFurniture>();
  readonly #avatars = new Map<number, Avatar>();
  readonly #listeners = new Set<RoomListener>();

  get visit(): RoomVisit {
    return this.#visit;
  }

  get floorPlan(): FloorPlan {
    return this.#floorPlan;
  }

  get stackingMap(): StackingMap {
    return this.#stackingMap;
  }

  get entryTile(): Tile | undefined {
    return this.#entryTile;
  }

  get canBuild(): boolean {
    return this.#canBuild;
  }

  get wallStepsPerTile(): number {
    return this.#wallStepsPerTile;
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

  findFurniture({ id, kind }: FurnitureReference): FloorFurniture | WallFurniture | undefined {
    return kind === 'floor' ? this.#floorFurniture.get(id) : this.#wallFurniture.get(id);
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
    this.#stackingMap = new StackingMap(0, []);
    this.#appearance = DEFAULT_APPEARANCE;
    this.#entryTile = undefined;
    this.#canBuild = false;
    this.#floorFurniture.clear();
    this.#wallFurniture.clear();
    this.#avatars.clear();
    this.#announce({ kind: 'cleared' });
  }

  startEntry(roomId: number): void {
    this.#changeVisit({ phase: 'entering', roomId, refusal: undefined });
  }

  waitAtDoor(): void {
    this.#changeVisit({ ...this.#visit, phase: 'waitingAtDoor' });
  }

  refuseEntry(refusal: RoomRefusal): void {
    this.#changeVisit({ ...this.#visit, phase: 'outside', refusal });
  }

  finishEntry(): void {
    this.#changeVisit({ ...this.#visit, phase: 'inside' });
  }

  leave(): void {
    this.clear();
    this.#changeVisit({ ...this.#visit, phase: 'outside' });
  }

  markEntryTile(entryTile: Tile): void {
    this.#entryTile = entryTile;
  }

  buildFloor(floorPlan: FloorPlan, wallStepsPerTile: number): void {
    this.#wallStepsPerTile = wallStepsPerTile;
    this.#floorPlan = floorPlan;
    this.#announce({ kind: 'surfaces' });
  }

  allowBuilding(canBuild: boolean): void {
    this.#canBuild = canBuild;
    this.#announce({ kind: 'rights' });
  }

  receiveStackingMap(stackingMap: StackingMap): void {
    this.#stackingMap = stackingMap;
  }

  decorate(appearance: Partial<RoomAppearance>): void {
    this.#appearance = { ...this.#appearance, ...appearance };
    this.#announce({ kind: 'surfaces' });
  }

  placeFloorFurniture(furniture: FloorFurniture): void {
    this.#floorFurniture.set(furniture.id, furniture);
    this.#announce({ kind: 'furniture', furniture: { kind: 'floor', id: furniture.id } });
  }

  changeFloorFurniture(id: number, change: Partial<FloorFurniture>): void {
    const furniture = this.#floorFurniture.get(id);
    if (furniture) this.placeFloorFurniture({ ...furniture, ...change });
  }

  removeFloorFurniture(id: number): void {
    if (this.#floorFurniture.delete(id)) this.#announce({ kind: 'furniture', furniture: { kind: 'floor', id } });
  }

  placeWallFurniture(furniture: WallFurniture): void {
    this.#wallFurniture.set(furniture.id, furniture);
    this.#announce({ kind: 'furniture', furniture: { kind: 'wall', id: furniture.id } });
  }

  removeWallFurniture(id: number): void {
    if (this.#wallFurniture.delete(id)) this.#announce({ kind: 'furniture', furniture: { kind: 'wall', id } });
  }

  addAvatar(avatar: Avatar): void {
    this.#avatars.set(avatar.roomIndex, avatar);
    this.#announce({ kind: 'avatar', roomIndex: avatar.roomIndex });
  }

  changeAvatar(roomIndex: number, change: AvatarPlacement | Partial<Avatar>): void {
    const avatar = this.#avatars.get(roomIndex);
    if (avatar) this.addAvatar({ ...avatar, ...change });
  }

  removeAvatar(roomIndex: number): void {
    if (this.#avatars.delete(roomIndex)) this.#announce({ kind: 'avatar', roomIndex });
  }

  express(roomIndex: number, expression: Expression): void {
    this.#announce({ kind: 'expression', roomIndex, expression });
  }

  gesture(roomIndex: number, gesture: string): void {
    this.#announce({ kind: 'petGesture', roomIndex, gesture });
  }

  speak(roomIndex: number, speech: Omit<Speech, 'speaker'>): void {
    const speaker = this.#avatars.get(roomIndex);
    if (speaker) this.#announce({ kind: 'speech', speech: { ...speech, speaker } });
  }

  #changeVisit(visit: RoomVisit): void {
    this.#visit = visit;
    this.#announce({ kind: 'visit' });
  }

  #announce(change: RoomChange): void {
    for (const listener of this.#listeners) listener(change);
  }
}
