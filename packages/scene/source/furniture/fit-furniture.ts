import type { FloorFurniture, StackingMap, Tile } from '@volt/world';
import { isOnFurniture, listCoveredTiles } from './footprint.ts';
import type { FurnitureArt } from './furniture-art.ts';

const HEIGHT_TOLERANCE = 0.01;

interface FittingRoom {
  readonly art: FurnitureArt;
  readonly origin: FloorFurniture | undefined;
  readonly stackingMap: StackingMap;
}

export const turnFurniture = (furniture: FloorFurniture, { rotations }: FurnitureArt, step = 1): FloorFurniture => {
  const nextRotation = rotations.at((rotations.indexOf(furniture.rotation) + step) % rotations.length);
  return { ...furniture, rotation: nextRotation ?? furniture.rotation };
};

export const fitFurniture = (
  furniture: FloorFurniture,
  { art: { size }, origin, stackingMap }: FittingRoom,
): FloorFurniture | undefined => {
  const isOwnTile = (tile: Tile): boolean => origin !== undefined && isOnFurniture(tile, origin, size);
  const z = origin && isOwnTile(furniture.position) ? origin.position.z : stackingMap.heightAt(furniture.position);
  if (z === undefined) return undefined;
  const canHold = (tile: Tile): boolean =>
    isOwnTile(tile) ||
    (stackingMap.canStackOn(tile) && Math.abs((stackingMap.heightAt(tile) ?? 0) - z) <= HEIGHT_TOLERANCE);
  return listCoveredTiles(furniture, size).every(canHold)
    ? { ...furniture, position: { ...furniture.position, z } }
    : undefined;
};
