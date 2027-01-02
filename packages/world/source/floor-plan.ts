const VOID_TILE = 'x';
export const VOID_HEIGHT = -1;
const HIGHEST_WALL_BASE = 20;
const WALL_HEIGHT = 3.6;
export const NO_FIXED_WALL_HEIGHT = -1;
const HEIGHT_RADIX = 36;
const LONGEST_SIDE = 256;

export interface Tile {
  readonly x: number;
  readonly y: number;
}

export interface EntryTile extends Tile {
  readonly rotation: number;
}

interface HeightGrid {
  readonly width: number;
  readonly length: number;
  readonly heights: Int8Array;
}

const readHeightmap = (heightmap: string): HeightGrid => {
  const rows = heightmap.split(/\r\n?|\n/).filter((row) => row !== '');
  const width = Math.max(0, ...rows.map((row) => row.length));
  if (Math.max(width, rows.length) > LONGEST_SIDE) throw new RangeError('A floor plan is too large');
  const heights = new Int8Array(width * rows.length).fill(VOID_HEIGHT);
  for (const [y, row] of rows.entries()) {
    for (const [x, symbol] of row.split('').entries()) {
      if (symbol.toLowerCase() !== VOID_TILE) heights[y * width + x] = Number.parseInt(symbol, HEIGHT_RADIX);
    }
  }
  return { width, length: rows.length, heights };
};

export class FloorPlan {
  readonly width: number;
  readonly length: number;
  readonly #fixedWallHeight: number;
  readonly #heights: Int8Array;
  #levels: readonly number[] | undefined;

  constructor(source: string | HeightGrid, fixedWallHeight = NO_FIXED_WALL_HEIGHT) {
    const { heights, length, width } = typeof source === 'string' ? readHeightmap(source) : source;
    this.#fixedWallHeight = fixedWallHeight;
    this.width = width;
    this.length = length;
    this.#heights = heights;
  }

  get fixedWallHeight(): number {
    return this.#fixedWallHeight;
  }

  get highestTile(): number {
    return this.levels[0] ?? 0;
  }

  get wallTop(): number {
    const isFixed = this.#fixedWallHeight !== NO_FIXED_WALL_HEIGHT;
    const base = Math.min(HIGHEST_WALL_BASE, isFixed ? this.#fixedWallHeight : this.highestTile);
    return base + WALL_HEIGHT + (isFixed ? this.#fixedWallHeight : 0);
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
    const heights = this.#heights.map((height, position) => {
      const tile = { x: position % this.width, y: Math.floor(position / this.width) };
      return isRemoved(tile) ? VOID_HEIGHT : height;
    });
    return new FloorPlan({ width: this.width, length: this.length, heights }, this.#fixedWallHeight);
  }

  withWallHeight(fixedWallHeight: number): FloorPlan {
    return new FloorPlan({ width: this.width, length: this.length, heights: this.#heights }, fixedWallHeight);
  }

  resize({ length, width }: Pick<FloorPlan, 'length' | 'width'>): FloorPlan {
    if (length === this.length && width === this.width) return this;
    return new FloorPlan({ width, length, heights: this.copyHeights(width, length) }, this.#fixedWallHeight);
  }

  copyHeights(width: number, length: number): Int8Array {
    const heights = new Int8Array(width * length).fill(VOID_HEIGHT);
    for (let y = 0; y < Math.min(this.length, length); y += 1) {
      const rowStart = y * this.width;
      heights.set(this.#heights.subarray(rowStart, rowStart + Math.min(this.width, width)), y * width);
    }
    return heights;
  }

  listChangedTiles(previous: FloorPlan): readonly Tile[] {
    const changed: Tile[] = [];
    for (const [position, height] of this.#heights.entries()) {
      if (height !== previous.#heights[position]) {
        changed.push({ x: position % this.width, y: Math.floor(position / this.width) });
      }
    }
    return changed;
  }

  #findLevels(): readonly number[] {
    const highestTile = this.#heights.reduce((highest, height) => Math.max(highest, height), 0);
    return Array.from({ length: highestTile + 1 }, (_level, depth) => highestTile - depth);
  }
}
