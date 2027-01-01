import { type OwnedFurniture, PLAIN_FURNITURE, type Room, type WallFurniture, type WallSpot } from '@volt/world';
import type { Point } from '../projection.ts';
import { findWalls, findWallSpot, type RoomWalls } from './find-wall-spot.ts';
import type { FurnitureSize } from './furniture-art.ts';
import type { FurnitureDisplay } from './furniture-display.ts';
import { hangFurniture } from './hang-furniture.ts';

type WallCargo = Pick<OwnedFurniture, 'id' | 'typeId' | 'state'>;

const isSameSpot = (first: WallSpot, second: WallSpot): boolean =>
  first.side === second.side &&
  first.x === second.x &&
  first.y === second.y &&
  first.stepsAcross === second.stepsAcross &&
  first.stepsDown === second.stepsDown;

export class WallCarrier {
  readonly #room: Room;
  readonly #display: FurnitureDisplay;
  #cargo: WallCargo | undefined;
  #size: FurnitureSize | undefined;
  #fittedFurniture: WallFurniture | undefined;
  #shownFurniture: WallFurniture | undefined;
  #shownWalls: RoomWalls | undefined;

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
    const walls = findWalls(this.#room);
    const spot = point && findWallSpot(point, walls, this.#size);
    this.#fittedFurniture = spot && this.#fit(this.#cargo, spot);
    this.#show(this.#cargo.id, walls);
  }

  leave(furniture: WallFurniture): void {
    this.release();
    this.#display.showPreview({ id: furniture.id, furniture: hangFurniture(furniture, this.#room) });
  }

  release(): void {
    this.#cargo = undefined;
    this.#size = undefined;
    this.#fittedFurniture = undefined;
    this.#shownWalls = undefined;
    this.#display.showPreview(undefined);
  }

  #show(id: number, walls: RoomWalls): void {
    const shownFurniture = this.#fittedFurniture ?? this.#room.wallFurniture.get(id);
    if (walls === this.#shownWalls && shownFurniture === this.#shownFurniture) return;
    this.#shownWalls = walls;
    this.#shownFurniture = shownFurniture;
    this.#display.showPreview({ id, furniture: shownFurniture && hangFurniture(shownFurniture, this.#room) });
  }

  #fit({ id, state, typeId }: WallCargo, spot: WallSpot): WallFurniture {
    if (this.#fittedFurniture && isSameSpot(spot, this.#fittedFurniture.spot)) return this.#fittedFurniture;
    const { ownerId, rental, usableBy } = PLAIN_FURNITURE;
    return { id, typeId, state, spot, ownerId, rental, usableBy };
  }
}
