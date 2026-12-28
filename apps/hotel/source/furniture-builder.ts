import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import { type FloorFurniture, findStackKey, type Inventory, type OwnedFurniture, type Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';

interface BuilderOptions {
  readonly room: Room;
  readonly inventory: Inventory;
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

export class FurnitureBuilder {
  readonly isCarrying: Accessor<boolean>;
  readonly #setIsCarrying: Setter<boolean>;
  readonly #options: BuilderOptions;
  #placedFurniture: OwnedFurniture | undefined;

  constructor(options: BuilderOptions) {
    this.#options = options;
    [this.isCarrying, this.#setIsCarrying] = createSignal(false);
    options.inventory.subscribe(() => this.#continueStack());
    options.room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'rights') this.stopCarrying();
      if (change.kind === 'floorFurniture') this.#followCarried(change.id);
    });
  }

  carryFromInventory(owned: OwnedFurniture): void {
    this.#carryOwned(owned, 0);
  }

  carryFromRoom(furniture: FloorFurniture): void {
    this.#placedFurniture = undefined;
    this.#carry(furniture);
  }

  drop(): void {
    const { scene, session } = this.#options;
    const { fittedFurniture } = scene.carrier;
    if (!fittedFurniture) return;
    if (this.#placedFurniture) {
      session.placeFurniture(fittedFurniture);
      return;
    }
    this.stopCarrying();
    session.moveFurniture(fittedFurniture);
  }

  turn(furniture: FloorFurniture): void {
    const turnedFurniture = this.#options.scene.findTurnedFurniture(furniture);
    if (turnedFurniture) this.#options.session.moveFurniture(turnedFurniture);
  }

  turnCarried(): void {
    this.#options.scene.carrier.turn();
  }

  pickUp({ id }: FloorFurniture): void {
    this.#options.session.pickUpFurniture(id);
  }

  stopCarrying(): void {
    this.#placedFurniture = undefined;
    this.#options.scene.carrier.release();
    this.#setIsCarrying(false);
  }

  #continueStack(): void {
    const { furniture } = this.#options.inventory;
    const placed = this.#placedFurniture;
    if (!placed || !furniture || furniture.has(placed.id)) return;
    const stackKey = findStackKey(placed);
    const nextFurniture = furniture.values().find((owned) => findStackKey(owned) === stackKey);
    if (nextFurniture) this.#carryOwned(nextFurniture, this.#options.scene.carrier.fittedFurniture?.rotation ?? 0);
    else this.stopCarrying();
  }

  #followCarried(id: number): void {
    const { room, scene } = this.#options;
    if (this.#placedFurniture || scene.carrier.carriedId !== id) return;
    if (!room.floorFurniture.has(id)) this.stopCarrying();
  }

  #carryOwned(owned: OwnedFurniture, rotation: number): void {
    const { id, state, typeId } = owned;
    this.#placedFurniture = owned;
    this.#carry({ id, typeId, state, rotation, position: { x: 0, y: 0, z: 0 } });
  }

  #carry(furniture: FloorFurniture): void {
    this.#setIsCarrying(true);
    void this.#options.scene.carrier.carry(furniture);
  }
}
