import { type OwnedFurniture, PLAIN_FURNITURE, type Room, type WallFurniture } from '@volt/world';
import type { Point } from '../projection.ts';
import { findWallSpot } from './find-wall-spot.ts';
import type { FurnitureSize } from './furniture-art.ts';
import type { FurnitureDisplay } from './furniture-display.ts';
import { hangFurniture } from './hang-furniture.ts';

type WallCargo = Pick<OwnedFurniture, 'id' | 'typeId' | 'state'>;

export class WallCarrier {
  readonly #room: Room;
  readonly #display: FurnitureDisplay;
  #cargo: WallCargo | undefined;
  #size: FurnitureSize | undefined;
  #fittedFurniture: WallFurniture | undefined;

  constructor(room: Room, display: FurnitureDisplay) {
    this.#room = room;
    this.#display = display;
  }

  get carriedId(): number | undefined {
    return this.#cargo?.id;
  }

  get fittedFurniture(): WallFurniture | undefined {
    return this.#fittedFurniture;
  }

  async carry(cargo: WallCargo): Promise<void> {
    this.release();
    this.#cargo = cargo;
    const look = await this.#display.loadLook(cargo);
    if (this.#cargo === cargo) this.#size = look?.art.size;
  }

  pointAt(point: Point | undefined): void {
    if (!this.#cargo || !this.#size) return;
    const { id, state, typeId } = this.#cargo;
    const spot = point && findWallSpot(point, this.#room, this.#size);
    this.#fittedFurniture = spot && {
      id,
      typeId,
      state,
      spot,
      ownerId: PLAIN_FURNITURE.ownerId,
      usableBy: PLAIN_FURNITURE.usableBy,
    };
    const shownFurniture = this.#fittedFurniture ?? this.#room.wallFurniture.get(id);
    this.#display.showPreview({ id, furniture: shownFurniture && hangFurniture(shownFurniture, this.#room) });
  }

  leave(furniture: WallFurniture): void {
    this.release();
    this.#display.showPreview({ id: furniture.id, furniture: hangFurniture(furniture, this.#room) });
  }

  release(): void {
    this.#cargo = undefined;
    this.#size = undefined;
    this.#fittedFurniture = undefined;
    this.#display.showPreview(undefined);
  }
}
