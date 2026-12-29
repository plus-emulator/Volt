import type { Avatar, Room, Tile } from '@volt/world';
import type { AvatarCast } from './avatar-cast.ts';

const CARRIED_INDEX = -1;

interface CarrierOptions {
  readonly room: Room;
  readonly cast: AvatarCast;
  readonly onChange: () => void;
}

export class CompanionCarrier {
  readonly #options: CarrierOptions;
  #companion: Avatar | undefined;
  #pointedTile: Tile | undefined;

  constructor(options: CarrierOptions) {
    this.#options = options;
  }

  get isCarrying(): boolean {
    return this.#companion !== undefined;
  }

  get pointedTile(): Tile | undefined {
    return this.#pointedTile;
  }

  carry(companion: Avatar): void {
    this.#companion = { ...companion, roomIndex: CARRIED_INDEX };
    this.#pointedTile = undefined;
  }

  pointAt(pointedTile: Tile | undefined): void {
    const tile = this.#findFloorTile(pointedTile);
    if (!this.#companion || (tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y)) return;
    this.#pointedTile = tile;
    this.#show();
  }

  release(): void {
    if (!this.#companion) return;
    this.#companion = undefined;
    this.#show();
  }

  #findFloorTile(tile: Tile | undefined): Tile | undefined {
    return tile && this.#options.room.floorPlan.heightAt(tile) !== undefined ? tile : undefined;
  }

  #show(): void {
    const { cast, onChange, room } = this.#options;
    const tile = this.#pointedTile;
    const position = tile && { ...tile, z: room.stackingMap.heightAt(tile) ?? 0 };
    cast.showPreview(this.#companion && position && { ...this.#companion, position });
    onChange();
  }
}
