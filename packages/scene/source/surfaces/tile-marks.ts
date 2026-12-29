import { type FloorPlan, listAreaTiles, type Tile, type TileArea } from '@volt/world';
import type { Sprite } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';
import { placeTileCursor } from './tile-cursor.ts';

const AREA_DEPTH = Number.NEGATIVE_INFINITY;

export class TileMarks {
  readonly #onChange: () => void;
  #pointedTile: Tile | undefined;
  #area: TileArea | undefined;

  constructor(onChange: () => void) {
    this.#onChange = onChange;
  }

  pointAt(tile: Tile | undefined): void {
    if (tile?.x === this.#pointedTile?.x && tile?.y === this.#pointedTile?.y) return;
    this.#pointedTile = tile;
    this.#onChange();
  }

  markArea(area: TileArea | undefined): void {
    this.#area = area;
    this.#onChange();
  }

  place(floorPlan: FloorPlan, tileCursor: SpriteAsset | undefined): readonly Sprite[] {
    if (!tileCursor) return [];
    const placeCursor = (tile: Tile): readonly Sprite[] => {
      const z = floorPlan.heightAt(tile);
      return z === undefined ? [] : [placeTileCursor({ ...tile, z }, tileCursor)];
    };
    const areaTiles = this.#area ? listAreaTiles(this.#area) : [];
    return [
      ...(this.#pointedTile ? placeCursor(this.#pointedTile) : []),
      ...areaTiles.flatMap(placeCursor).map((cursor) => ({ ...cursor, depth: AREA_DEPTH })),
    ];
  }
}
