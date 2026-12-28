import type { FloorFurniture, Tile } from '@volt/world';
import type { FurnitureSize } from './furniture-art.ts';

const isTurned = (rotation: number): boolean => rotation % 4 === 2;

export const isOnFurniture = (
  { x, y }: Tile,
  { position, rotation }: FloorFurniture,
  { length, width }: FurnitureSize,
): boolean => {
  const [spanX, spanY] = isTurned(rotation) ? [length, width] : [width, length];
  return x >= position.x && x < position.x + spanX && y >= position.y && y < position.y + spanY;
};

export const listCoveredTiles = (
  { position, rotation }: FloorFurniture,
  { length, width }: FurnitureSize,
): readonly Tile[] => {
  const [spanX, spanY] = isTurned(rotation) ? [length, width] : [width, length];
  return Array.from({ length: spanX * spanY }, (_tile, tileNumber) => ({
    x: position.x + (tileNumber % spanX),
    y: position.y + Math.floor(tileNumber / spanX),
  }));
};
