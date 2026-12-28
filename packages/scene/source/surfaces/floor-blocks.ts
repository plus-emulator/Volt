import type { FloorPlan } from '@volt/world';

export interface FloorBlock {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
  readonly length: number;
}

export const findFloorBlocks = (floorPlan: FloorPlan): readonly FloorBlock[] => {
  const coveredTiles = new Set<number>();
  const isRowOpen = ({ width, x, z }: FloorBlock, row: number): boolean => {
    for (let column = x; column < x + width; column += 1) {
      const isCovered = coveredTiles.has(row * floorPlan.width + column);
      if (isCovered || floorPlan.heightAt({ x: column, y: row }) !== z) return false;
    }
    return true;
  };
  const growBlock = (start: FloorBlock): FloorBlock => {
    let { length, width } = start;
    while (isRowOpen({ ...start, x: start.x + width }, start.y)) width += 1;
    while (isRowOpen({ ...start, width }, start.y + length)) length += 1;
    return { ...start, width, length };
  };
  const coverBlock = ({ length, width, x, y }: FloorBlock): void => {
    for (let tile = 0; tile < width * length; tile += 1) {
      coveredTiles.add((y + Math.floor(tile / width)) * floorPlan.width + x + (tile % width));
    }
  };
  const blocks: FloorBlock[] = [];
  for (let tile = 0; tile < floorPlan.width * floorPlan.length; tile += 1) {
    const x = tile % floorPlan.width;
    const y = Math.floor(tile / floorPlan.width);
    const z = floorPlan.heightAt({ x, y });
    if (z === undefined || coveredTiles.has(tile)) continue;
    const block = growBlock({ x, y, z, width: 1, length: 1 });
    coverBlock(block);
    blocks.push(block);
  }
  return blocks;
};
