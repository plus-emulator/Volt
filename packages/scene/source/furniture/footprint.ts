import { type FloorFurniture, listAreaTiles, type Tile } from '@volt/world';
import type { FurnitureSize } from './furniture-art.ts';

const isTurned = (rotation: number): boolean => rotation % 4 === 2;

const measureArea = ({ position: { x, y }, rotation }: FloorFurniture, { length, width }: FurnitureSize) => ({
  x,
  y,
  width: isTurned(rotation) ? length : width,
  length: isTurned(rotation) ? width : length,
});

export const findNearestTile = (tile: Tile, furniture: FloorFurniture, size: FurnitureSize): Tile => {
  const { length, width, x, y } = measureArea(furniture, size);
  return {
    x: Math.min(Math.max(tile.x, x), x + width - 1),
    y: Math.min(Math.max(tile.y, y), y + length - 1),
  };
};

export const isOnFurniture = (tile: Tile, furniture: FloorFurniture, size: FurnitureSize): boolean => {
  const nearest = findNearestTile(tile, furniture, size);
  return nearest.x === tile.x && nearest.y === tile.y;
};

export const listCoveredTiles = (furniture: FloorFurniture, size: FurnitureSize): readonly Tile[] =>
  listAreaTiles(measureArea(furniture, size));
