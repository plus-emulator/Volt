const VOID_TILE = 'x';
const VOID_HEIGHT = -1;
const HIGHEST_WALL_BASE = 26;
const NO_FIXED_WALL_HEIGHT = -1;
const HEIGHT_RADIX = 36;

export interface Tile {
  readonly x: number;
  readonly y: number;
}

export interface EntryTile extends Tile {
  readonly rotation: number;
}

export class FloorPlan {
  readonly width: number;
  readonly length: number;
  readonly #heightmap: string;
  readonly #fixedWallHeight: number;
  readonly #heights: Int8Array;
  #levels: readonly number[] | undefined;

  constructor(heightmap: string, fixedWallHeight = NO_FIXED_WALL_HEIGHT) {
    this.#fixedWallHeight = fixedWallHeight;
    this.#heightmap = heightmap;
    const rows = heightmap.split(/\r\n?|\n/).filter((row) => row !== '');
    this.width = Math.max(0, ...rows.map((row) => row.length));
    this.length = rows.length;
    this.#heights = new Int8Array(this.width * this.length).fill(VOID_HEIGHT);
    for (const [y, row] of rows.entries()) this.#readRow(y, row);
  }

  get fixedWallHeight(): number {
    return this.#fixedWallHeight;
  }

  get highestTile(): number {
    return this.levels[0] ?? 0;
  }

  get wallBase(): number {
    const hasFixedHeight = this.#fixedWallHeight !== NO_FIXED_WALL_HEIGHT;
    return Math.min(HIGHEST_WALL_BASE, hasFixedHeight ? this.#fixedWallHeight : this.highestTile);
  }

  get levels(): readonly number[] {
    this.#levels ??= this.#findLevels();
    return this.#levels;
  }

  heightAt({ x, y }: Tile): number | undefined {
    if (x < 0 || y < 0 || x >= this.width || y >= this.length) return undefined;
    const height = this.#heights[y * this.width + x];
    return height === VOID_HEIGHT ? undefined : height;
  }

  withoutTile({ x, y }: Tile): FloorPlan {
    return this.withoutTiles((tile) => tile.x === x && tile.y === y);
  }

  withoutTiles(isRemoved: (tile: Tile) => boolean): FloorPlan {
    const reducedPlan = new FloorPlan(this.#heightmap, this.#fixedWallHeight);
    reducedPlan.#heights.set(
      this.#heights.map((height, position) => {
        const tile = { x: position % this.width, y: Math.floor(position / this.width) };
        return isRemoved(tile) ? VOID_HEIGHT : height;
      }),
    );
    return reducedPlan;
  }

  #findLevels(): readonly number[] {
    const highestTile = this.#heights.reduce((highest, height) => Math.max(highest, height), 0);
    return Array.from({ length: highestTile + 1 }, (_level, depth) => highestTile - depth);
  }

  #readRow(y: number, row: string): void {
    for (const [x, symbol] of row.split('').entries()) {
      if (symbol.toLowerCase() !== VOID_TILE) this.#heights[y * this.width + x] = Number.parseInt(symbol, HEIGHT_RADIX);
    }
  }
}
