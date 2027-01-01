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
  type OwnedFurniture,
  PLAIN_FURNITURE,
  type Player,
  readColorVariant,
  type Room,
  type Tile,
  type WallFurniture,
  type WarehouseFurniture,
} from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { createCompanionMover } from './companion-mover.ts';

export type BuildingShortcut = 'move' | 'turn' | 'pickUp';

interface BuilderOptions {
  readonly player: Player;
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

const DECORATION_CATEGORIES = new Set([2, 3, 4]);
const WAREHOUSE_PREVIEW_ID = -1;

const createCargo = (furniture: Pick<FloorFurniture, 'id' | 'typeId'> & Partial<FloorFurniture>): FloorFurniture => ({
  ...PLAIN_FURNITURE,
  state: '',
  rotation: 0,
  position: { x: 0, y: 0, z: 0 },
  ...furniture,
});

export class RoomBuilder {
  readonly carrying: Accessor<Carrying | undefined>;
  readonly isRearranging: Accessor<boolean>;
  readonly heldFurniture: Accessor<WarehouseFurniture | undefined>;
  readonly #setCarrying: Setter<Carrying | undefined>;
  readonly #setIsRearranging: Setter<boolean>;
  readonly #setHeldFurniture: Setter<WarehouseFurniture | undefined>;
  readonly companionMover: ReturnType<typeof createCompanionMover>;
  readonly #options: BuilderOptions;
  #placedFurniture: OwnedFurniture | undefined;
  #movedFurniture: FurnitureReference | undefined;
  #placeCompanion: ((tile: Tile) => void) | undefined;
  #warehouseFurniture: WarehouseFurniture | undefined;
  #isPlacedOnce = false;

  constructor(options: BuilderOptions) {
    this.#options = options;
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
    this.stopCarrying();
    this.#movedFurniture = { id, kind };
    this.#setCarrying({ kind, isPlaced: true });
    if (floorFurniture) void scene.floorCarrier.carry(floorFurniture);
    if (wallFurniture) void scene.wallCarrier.carry(wallFurniture);
  }

  carryFromWarehouse(furniture: WarehouseFurniture, isPlacedOnce = false): () => void {
    const { floorCarrier, wallCarrier } = this.#options.scene;
    const { height, kind, rotation = 0, state = '', typeId, variant } = furniture;
    this.stopCarrying();
    this.#warehouseFurniture = furniture;
    this.#isPlacedOnce = isPlacedOnce;
    this.#setHeldFurniture(() => furniture);
    this.#setCarrying({ kind, isPlaced: false, look: { kind, typeId, state: variant } });
    if (kind === 'wall') {
      void wallCarrier.carry({ id: WAREHOUSE_PREVIEW_ID, typeId, state: variant });
    } else {
      const properties = readColorVariant(variant);
      void floorCarrier.carry(createCargo({ id: WAREHOUSE_PREVIEW_ID, typeId, rotation, state, properties }), height);
    }
    return () => {
      if (this.#warehouseFurniture === furniture) this.stopCarrying();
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
    this.stopCarrying();
    this.#placeCompanion = place;
    this.#setCarrying({ kind: 'companion', isPlaced: false });
    this.#options.scene.companionCarrier.carry(avatar);
  }

  drop(): void {
    if (this.#placeCompanion) this.#dropCompanion(this.#placeCompanion);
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

  #dropOnFloor(furniture: FloorFurniture): void {
    const { session } = this.#options;
    if (this.#warehouseFurniture) {
      session.panelCommands.warehouse.placeOnFloor(this.#warehouseFurniture, furniture);
      if (this.#isPlacedOnce) this.stopCarrying();
    } else if (this.#placedFurniture) session.furniture.placeOnFloor(furniture);
    else {
      this.stopCarrying();
      session.furniture.moveOnFloor(furniture);
    }
  }

  #dropOnWall(furniture: WallFurniture): void {
    const { session } = this.#options;
    if (this.#warehouseFurniture) {
      session.panelCommands.warehouse.hang(this.#warehouseFurniture, furniture);
      if (this.#isPlacedOnce) this.stopCarrying();
    } else if (this.#placedFurniture) session.furniture.hang(furniture);
    else {
      this.stopCarrying();
      session.furniture.moveOnWall(furniture);
    }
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
    const furniture = this.#movedFurniture;
    this.stopCarrying();
    if (furniture) this.pickUp(furniture);
  }

  stopCarrying(): void {
    this.#placedFurniture = undefined;
    this.#movedFurniture = undefined;
    this.#placeCompanion = undefined;
    this.#warehouseFurniture = undefined;
    this.#setHeldFurniture(undefined);
    this.#options.scene.floorCarrier.release();
    this.#options.scene.wallCarrier.release();
    this.#options.scene.companionCarrier.release();
    this.#setCarrying(undefined);
  }

  #continueStack(): void {
    const { furniture } = this.#options.inventory;
    const placed = this.#placedFurniture;
    if (!placed || !furniture || furniture.has(placed.id)) return;
    const stackKey = findStackKey(placed);
    const nextFurniture = furniture.values().find((owned) => findStackKey(owned) === stackKey);
    if (nextFurniture) this.#carryOwned(nextFurniture, this.#options.scene.floorCarrier.fittedFurniture?.rotation ?? 0);
    else this.stopCarrying();
  }

  #followCarried(changed: FurnitureReference): void {
    const { room, scene } = this.#options;
    if (this.#placedFurniture || room.findFurniture(changed)) return;
    const { carriedId } = changed.kind === 'floor' ? scene.floorCarrier : scene.wallCarrier;
    if (carriedId === changed.id) this.stopCarrying();
  }

  #carryOwned(owned: OwnedFurniture, rotation: number): void {
    const { floorCarrier, wallCarrier } = this.#options.scene;
    this.stopCarrying();
    this.#placedFurniture = owned;
    this.#setCarrying({ kind: owned.kind, isPlaced: false, look: owned, owned });
    if (owned.kind === 'wall') {
      void wallCarrier.carry(owned);
      return;
    }
    const { groupLook, id, state, typeId, wrapping } = owned;
    const properties = readColorVariant(state);
    void floorCarrier.carry(createCargo({ id, typeId, state, wrapping, groupLook, rotation, properties }));
  }
}
