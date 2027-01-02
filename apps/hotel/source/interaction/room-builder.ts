import type { Carrying } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import {
  findStackKey,
  type Avatar,
  findCompanionPermissions,
  type FloorFurniture,
  type FurnitureReference,
  type Inventory,
  NOTE_CATEGORY,
  type OwnedFurniture,
  type Player,
  readColorVariant,
  type Room,
  type Tile,
  type WallFurniture,
  type WarehouseFurniture,
} from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { createCompanionMover } from './companion-mover.ts';
import {
  createCargo,
  createOrderedCargo,
  describeCarrying,
  describeLook,
  findPlacing,
  NEW_FURNITURE_ID,
  type NewFurnitureOrder,
} from './new-furniture.ts';

export type BuildingShortcut = 'move' | 'turn' | 'pickUp';

interface BuilderOptions {
  readonly player: Player;
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

type Carried =
  | { readonly kind: 'owned'; readonly furniture: OwnedFurniture }
  | { readonly kind: 'moved'; readonly furniture: FurnitureReference }
  | { readonly kind: 'companion'; readonly place: (tile: Tile) => void }
  | { readonly kind: 'new'; readonly order: NewFurnitureOrder };

const DECORATION_CATEGORIES = new Set([2, 3, 4]);

export class RoomBuilder {
  readonly carrying: Accessor<Carrying | undefined>;
  readonly isRearranging: Accessor<boolean>;
  readonly heldFurniture: Accessor<WarehouseFurniture | undefined>;
  readonly #setCarrying: Setter<Carrying | undefined>;
  readonly #setIsRearranging: Setter<boolean>;
  readonly #setHeldFurniture: Setter<WarehouseFurniture | undefined>;
  readonly carriers: Pick<RoomScene, 'floorCarrier' | 'tryDecorations' | 'wallCarrier'>;
  readonly companionMover: ReturnType<typeof createCompanionMover>;
  readonly #options: BuilderOptions;
  #carried: Carried | undefined;

  constructor(options: BuilderOptions) {
    this.#options = options;
    this.carriers = options.scene;
    this.companionMover = createCompanionMover(options, (avatar, place) => this.#carryAvatar(avatar, place));
    [this.carrying, this.#setCarrying] = createSignal<Carrying>();
    [this.isRearranging, this.#setIsRearranging] = createSignal(false);
    [this.heldFurniture, this.#setHeldFurniture] = createSignal<WarehouseFurniture>();
    options.inventory.subscribe(() => this.#continueStack());
    options.room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'rights') this.rearrange(false);
      if (change.kind === 'furniture') this.#followCarried(change.furniture);
    });
  }

  readonly isCarrying = (): boolean => this.carrying() !== undefined;

  get hasSpot(): boolean {
    const { companionCarrier, floorCarrier, wallCarrier } = this.#options.scene;
    return Boolean(floorCarrier.fittedFurniture ?? wallCarrier.fittedFurniture ?? companionCarrier.pointedTile);
  }

  rearrange(isWanted: boolean): void {
    this.stopCarrying();
    this.#setIsRearranging(isWanted);
  }

  carryFromInventory(owned: OwnedFurniture): void {
    if (DECORATION_CATEGORIES.has(owned.category)) this.#options.session.furniture.decorateRoom(owned.id);
    else this.#carryOwned(owned, 0);
  }

  carryFromRoom({ id, kind }: FurnitureReference): void {
    const { room, scene } = this.#options;
    const floorFurniture = kind === 'floor' ? room.floorFurniture.get(id) : undefined;
    const wallFurniture = kind === 'wall' ? room.wallFurniture.get(id) : undefined;
    if (!floorFurniture && !wallFurniture) return;
    this.#startCarrying({ kind: 'moved', furniture: { id, kind } }, { kind, isPlaced: true });
    if (floorFurniture) void scene.floorCarrier.carry(floorFurniture);
    if (wallFurniture) void scene.wallCarrier.carry(wallFurniture);
  }

  carryNew(order: NewFurnitureOrder): () => void {
    const { floorCarrier, wallCarrier } = this.#options.scene;
    const { furniture } = order;
    const carried: Carried = { kind: 'new', order };
    this.#startCarrying(carried, describeCarrying(order));
    this.#setHeldFurniture(() => furniture);
    if (furniture.kind === 'wall') void wallCarrier.carry({ id: NEW_FURNITURE_ID, ...describeLook(order) });
    else void floorCarrier.carry(createOrderedCargo(order), furniture.height);
    return () => {
      if (this.#carried === carried) this.stopCarrying();
    };
  }

  changeCompanion(roomIndex: number, shortcut: BuildingShortcut): boolean {
    const { player, room } = this.#options;
    const companion = room.avatars.get(roomIndex);
    if (!companion || !findCompanionPermissions(room, player, companion).canMove) return false;
    if (shortcut === 'move') this.companionMover.move(companion);
    else if (shortcut === 'turn') this.companionMover.turn(companion);
    else this.companionMover.pickUp(companion);
    return true;
  }

  changeFurniture(furniture: FurnitureReference, shortcut: BuildingShortcut): void {
    if (shortcut === 'move') this.carryFromRoom(furniture);
    else if (shortcut === 'turn') this.turn(furniture);
    else this.pickUp(furniture);
  }

  #carryAvatar(avatar: Avatar, place: (tile: Tile) => void): void {
    this.#startCarrying({ kind: 'companion', place }, { kind: 'companion', isPlaced: false });
    this.#options.scene.companionCarrier.carry(avatar);
  }

  drop(): void {
    const carried = this.#carried;
    if (carried?.kind === 'companion') this.#dropCompanion(carried.place);
    else if (carried?.kind === 'new') this.#dropNew(carried.order);
    else this.#dropFurniture();
  }

  #dropCompanion(place: (tile: Tile) => void): void {
    const { pointedTile } = this.#options.scene.companionCarrier;
    if (!pointedTile) return;
    this.stopCarrying();
    place(pointedTile);
  }

  #dropFurniture(): void {
    const { scene } = this.#options;
    const { fittedFurniture: floorFurniture } = scene.floorCarrier;
    const { fittedFurniture: wallFurniture } = scene.wallCarrier;
    if (floorFurniture) this.#dropOnFloor(floorFurniture);
    if (wallFurniture) this.#dropOnWall(wallFurniture);
  }

  #dropNew(order: NewFurnitureOrder): void {
    const place = findPlacing(order, this.#options.scene);
    if (!place) return;
    if (order.isPlacedOnce) this.stopCarrying();
    place();
  }

  #dropOnFloor(furniture: FloorFurniture): void {
    const { session } = this.#options;
    if (this.#carried?.kind === 'owned') session.furniture.placeOnFloor(furniture);
    else {
      this.stopCarrying();
      session.furniture.moveOnFloor(furniture);
    }
  }

  #dropOnWall(furniture: WallFurniture): void {
    const { furniture: commands } = this.#options.session;
    const owned = this.#carried?.kind === 'owned' ? this.#carried.furniture : undefined;
    const isNote = owned?.category === NOTE_CATEGORY;
    if (!owned || isNote) this.stopCarrying();
    if (isNote) commands.hangNote(furniture);
    else if (owned) commands.hang(furniture);
    else commands.moveOnWall(furniture);
  }

  turn({ id, kind }: FurnitureReference): void {
    const { room, scene, session } = this.#options;
    const furniture = kind === 'floor' ? room.floorFurniture.get(id) : undefined;
    const turnedFurniture = furniture && scene.findTurnedFurniture(furniture);
    if (turnedFurniture) session.furniture.moveOnFloor(turnedFurniture);
  }

  turnCarried(step: number): void {
    this.#options.scene.floorCarrier.turn(step);
  }

  pickUp(furniture: FurnitureReference): void {
    this.#options.session.furniture.pickUp(furniture);
  }

  pickUpCarried(): void {
    const carried = this.#carried;
    this.stopCarrying();
    if (carried?.kind === 'moved') this.pickUp(carried.furniture);
  }

  stopCarrying(): void {
    this.#carried = undefined;
    this.#setHeldFurniture(undefined);
    this.#options.scene.floorCarrier.release();
    this.#options.scene.wallCarrier.release();
    this.#options.scene.companionCarrier.release();
    this.#setCarrying(undefined);
  }

  #startCarrying(carried: Carried, carrying: Carrying): void {
    this.stopCarrying();
    this.#carried = carried;
    this.#setCarrying(carrying);
  }

  #continueStack(): void {
    const { inventory } = this.#options;
    if (this.#carried?.kind !== 'owned' || inventory.find(this.#carried.furniture.id)) return;
    const stackKey = findStackKey(this.#carried.furniture);
    const nextFurniture = inventory.furniture?.values().find((owned) => findStackKey(owned) === stackKey);
    if (nextFurniture) this.#carryOwned(nextFurniture, this.#options.scene.floorCarrier.fittedFurniture?.rotation ?? 0);
    else this.stopCarrying();
  }

  #followCarried(changed: FurnitureReference): void {
    const { room, scene } = this.#options;
    if (this.#carried?.kind === 'owned' || room.findFurniture(changed)) return;
    const { carriedId } = changed.kind === 'floor' ? scene.floorCarrier : scene.wallCarrier;
    if (carriedId === changed.id) this.stopCarrying();
  }

  #carryOwned(owned: OwnedFurniture, rotation: number): void {
    const { floorCarrier, wallCarrier } = this.#options.scene;
    const carrying: Carrying = { kind: owned.kind, isPlaced: false, look: owned, owned };
    this.#startCarrying({ kind: 'owned', furniture: owned }, carrying);
    if (owned.kind === 'wall') {
      void wallCarrier.carry(owned);
      return;
    }
    const { groupLook, id, state, typeId, wrapping } = owned;
    const properties = readColorVariant(state);
    void floorCarrier.carry(createCargo({ id, typeId, state, wrapping, groupLook, rotation, properties }));
  }
}
