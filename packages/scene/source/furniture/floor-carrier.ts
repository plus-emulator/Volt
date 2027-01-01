import type { FloorFurniture, Room, Tile } from '@volt/world';
import { fitFurniture, turnFurniture } from './fit-furniture.ts';
import type { FurnitureArt } from './furniture-art.ts';
import type { FurnitureDisplay } from './furniture-display.ts';

interface Cargo {
  readonly furniture: FloorFurniture;
  readonly origin: FloorFurniture | undefined;
  readonly art: FurnitureArt;
  readonly height: number | undefined;
}

const raiseFurniture = (furniture: FloorFurniture, height = furniture.position.z): FloorFurniture => ({
  ...furniture,
  position: { ...furniture.position, z: height },
});

export class FloorCarrier {
  readonly #room: Room;
  readonly #display: FurnitureDisplay;
  #cargo: Cargo | undefined;
  #fittedFurniture: FloorFurniture | undefined;
  #pointedTile: Tile | undefined;
  #requestedId: number | undefined;

  constructor(room: Room, display: FurnitureDisplay) {
    this.#room = room;
    this.#display = display;
  }

  get carriedId(): number | undefined {
    return this.#requestedId;
  }

  get fittedFurniture(): FloorFurniture | undefined {
    return this.#fittedFurniture;
  }

  async carry(furniture: FloorFurniture, height?: number): Promise<void> {
    this.release();
    this.#requestedId = furniture.id;
    const look = await this.#display.loadLook(furniture);
    if (!look || this.#requestedId !== furniture.id) return;
    const { art } = look;
    const origin = this.#room.floorFurniture.get(furniture.id);
    const canKeepRotation = origin !== undefined || art.rotations.includes(furniture.rotation);
    const rotation = canKeepRotation ? furniture.rotation : (art.rotations[0] ?? 0);
    this.#cargo = { art, height, origin, furniture: { ...furniture, rotation, step: undefined } };
    this.#fit();
  }

  pointAt(tile: Tile | undefined): void {
    if (tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y) return;
    this.#pointedTile = tile;
    this.#fit();
  }

  turn(step: number): void {
    if (!this.#cargo) return;
    this.#cargo = { ...this.#cargo, furniture: turnFurniture(this.#cargo.furniture, this.#cargo.art, step) };
    this.#fit();
  }

  leave(furniture: FloorFurniture): void {
    this.release();
    this.#display.showPreview({ id: furniture.id, furniture });
  }

  release(): void {
    this.#cargo = undefined;
    this.#fittedFurniture = undefined;
    this.#requestedId = undefined;
    this.#display.showPreview(undefined);
  }

  #fit(): void {
    if (!this.#cargo) return;
    const { art, furniture, height, origin } = this.#cargo;
    const { stackingMap } = this.#room;
    const tile = this.#pointedTile;
    const candidate = tile && { ...furniture, position: { ...tile, z: 0 } };
    const fittedFurniture =
      candidate &&
      (fitFurniture(candidate, { art, origin, stackingMap }) ??
        fitFurniture(turnFurniture(candidate, art), { art, origin, stackingMap }));
    this.#fittedFurniture = fittedFurniture && raiseFurniture(fittedFurniture, height);
    this.#display.showPreview({ id: furniture.id, furniture: this.#fittedFurniture ?? origin });
  }
}
