import type { Tile } from './floor-plan.ts';

export interface TileArea extends Tile {
  readonly width: number;
  readonly length: number;
}

export const spanTiles = (one: Tile, other: Tile): TileArea => ({
  x: Math.min(one.x, other.x),
  y: Math.min(one.y, other.y),
  width: Math.abs(one.x - other.x) + 1,
  length: Math.abs(one.y - other.y) + 1,
});

export const listAreaTiles = ({ length, width, x, y }: TileArea): readonly Tile[] =>
  Array.from({ length: width * length }, (_tile, tileNumber) => ({
    x: x + (tileNumber % width),
    y: y + Math.floor(tileNumber / width),
  }));
