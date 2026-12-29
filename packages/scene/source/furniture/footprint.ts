import { type FloorFurniture, listAreaTiles, type Tile } from '@volt/world';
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
  return listAreaTiles({ x: position.x, y: position.y, width: spanX, length: spanY });
};
