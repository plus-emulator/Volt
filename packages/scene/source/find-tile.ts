import type { Tile } from '@volt/world';
import { type Point, unprojectPoint } from './projection.ts';

interface TileHeights {
  readonly levels: readonly number[];
  readonly heightAt: (tile: Tile) => number | undefined;
}

export const findTile = (point: Point, heights: TileHeights): Tile | undefined => {
  for (const level of heights.levels) {
    const tile = unprojectPoint(point, level);
    if (heights.heightAt(tile) === level) return tile;
  }
  return undefined;
};
