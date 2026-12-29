import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import {
  findStackKey,
  type FurnitureReference,
  type Inventory,
  type OwnedCompanion,
  type OwnedFurniture,
  PLAIN_FURNITURE,
  type Room,
} from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { poseAvatar } from './pose-avatar.ts';

interface BuilderOptions {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

const DECORATION_CATEGORIES = new Set([2, 3, 4]);

export class RoomBuilder {
  readonly isCarrying: Accessor<boolean>;
  readonly #setIsCarrying: Setter<boolean>;
  readonly #options: BuilderOptions;
  #placedFurniture: OwnedFurniture | undefined;
  #placedCompanion: OwnedCompanion | undefined;

  constructor(options: BuilderOptions) {
    this.#options = options;
    [this.isCarrying, this.#setIsCarrying] = createSignal(false);
    options.inventory.subscribe(() => this.#continueStack());
    options.room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'rights') this.stopCarrying();
      if (change.kind === 'furniture') this.#followCarried(change.furniture);
    });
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
    this.#setIsCarrying(true);
    if (floorFurniture) void scene.floorCarrier.carry(floorFurniture);
    if (wallFurniture) void scene.wallCarrier.carry(wallFurniture);
  }

  carryCompanion(companion: OwnedCompanion): void {
    this.stopCarrying();
    this.#placedCompanion = companion;
    this.#setIsCarrying(true);
    this.#options.scene.companionCarrier.carry(poseAvatar(companion));
  }

  drop(): void {
    if (this.#placedCompanion) this.#dropCompanion(this.#placedCompanion);
    else this.#dropFurniture();
  }

  #dropCompanion(companion: OwnedCompanion): void {
    const { pointedTile } = this.#options.scene.companionCarrier;
    if (!pointedTile) return;
    this.stopCarrying();
    this.#options.session.companions.place(companion, pointedTile);
  }

  #dropFurniture(): void {
    const { scene, session } = this.#options;
    const floorFurniture = scene.floorCarrier.fittedFurniture;
    const wallFurniture = scene.wallCarrier.fittedFurniture;
    if (this.#placedFurniture) {
      if (floorFurniture) session.furniture.placeOnFloor(floorFurniture);
      if (wallFurniture) session.furniture.hang(wallFurniture);
    } else if (floorFurniture || wallFurniture) {
      this.stopCarrying();
      if (floorFurniture) session.furniture.moveOnFloor(floorFurniture);
      if (wallFurniture) session.furniture.moveOnWall(wallFurniture);
    }
  }

  turn({ id, kind }: FurnitureReference): void {
    const { room, scene, session } = this.#options;
    const furniture = kind === 'floor' ? room.floorFurniture.get(id) : undefined;
    const turnedFurniture = furniture && scene.findTurnedFurniture(furniture);
    if (turnedFurniture) session.furniture.moveOnFloor(turnedFurniture);
  }

  turnCarried(): void {
    this.#options.scene.floorCarrier.turn();
  }

  pickUp(furniture: FurnitureReference): void {
    this.#options.session.furniture.pickUp(furniture);
  }

  stopCarrying(): void {
    this.#placedFurniture = undefined;
    this.#placedCompanion = undefined;
    this.#options.scene.floorCarrier.release();
    this.#options.scene.wallCarrier.release();
    this.#options.scene.companionCarrier.release();
    this.#setIsCarrying(false);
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
    this.#setIsCarrying(true);
    if (owned.kind === 'wall') {
      void wallCarrier.carry(owned);
      return;
    }
    const { id, state, typeId, wrapping } = owned;
    void floorCarrier.carry({
      ...PLAIN_FURNITURE,
      id,
      typeId,
      state,
      wrapping,
      rotation,
      position: { x: 0, y: 0, z: 0 },
    });
  }
}
