import type { FloorPlan, Tile } from '@volt/world';
import type { Sprite } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import type { AvatarMarks } from '../avatar/avatar-marks.ts';
import { placeSeatRing, placeTileCursor } from './tile-cursor.ts';

const LOWEST_RAISED_SEAT = 0.8;

interface PlacedMarks {
  readonly floorPlan: FloorPlan;
  readonly tileCursor: SpriteAsset;
  readonly sprites: readonly Sprite[];
}

export class TileMarks {
  readonly #onChange: () => void;
  readonly #loadRareMarks: () => Promise<AvatarMarks>;
  #pointedTile: Tile | undefined;
  #seatHeight: number | undefined;
  #ring: SpriteAsset | undefined;
  #hasAskedForRing = false;
  #placed: PlacedMarks | undefined;

  constructor(loadRareMarks: () => Promise<AvatarMarks>, onChange: () => void) {
    this.#loadRareMarks = loadRareMarks;
    this.#onChange = onChange;
  }

  pointAt(tile: Tile | undefined, seatHeight?: number): void {
    const isSameTile = tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y;
    if (isSameTile && seatHeight === this.#seatHeight) return;
    this.#pointedTile = tile;
    this.#seatHeight = seatHeight;
    this.#change();
  }

  place(floorPlan: FloorPlan, tileCursor: SpriteAsset | undefined): readonly Sprite[] {
    if (!tileCursor) return [];
    if (this.#placed?.floorPlan !== floorPlan || this.#placed.tileCursor !== tileCursor) {
      this.#placed = { floorPlan, tileCursor, sprites: this.#compose(floorPlan, tileCursor) };
    }
    return this.#placed.sprites;
  }

  #change(): void {
    this.#placed = undefined;
    this.#onChange();
  }

  #compose(floorPlan: FloorPlan, tileCursor: SpriteAsset): readonly Sprite[] {
    const tile = this.#pointedTile;
    if (!tile) return [];
    const z = floorPlan.heightAt(tile);
    const ring = this.#placeRing(tile, floorPlan);
    return z === undefined ? ring : [placeTileCursor({ ...tile, z }, tileCursor), ...ring];
  }

  #placeRing(tile: Tile, floorPlan: FloorPlan): readonly Sprite[] {
    const seatHeight = this.#seatHeight ?? 0;
    if (seatHeight - (floorPlan.heightAt(tile) ?? seatHeight) <= LOWEST_RAISED_SEAT) return [];
    if (this.#ring) return [placeSeatRing({ ...tile, z: seatHeight }, this.#ring)];
    void this.#findRing();
    return [];
  }

  async #findRing(): Promise<void> {
    if (this.#hasAskedForRing) return;
    this.#hasAskedForRing = true;
    this.#ring = (await this.#loadRareMarks()).get('seat_ring');
    this.#change();
  }
}
