import type { FloorPlan } from '@volt/world';
import { buildFloorSteps, type FloorSteps, STEPS_PER_TILE } from './floor-steps.ts';

export interface FloorBlock {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
  readonly length: number;
}

const findRowBlocks = (steps: FloorSteps, row: number): readonly FloorBlock[] => {
  const blocks: FloorBlock[] = [];
  let start = 0;
  for (let end = 1; end <= steps.width; end += 1) {
    const height = steps.heightAt(start, row);
    if (end < steps.width && steps.heightAt(end, row) === height) continue;
    if (height !== undefined) blocks.push({ x: start, y: row, z: height, width: end - start, length: 1 });
    start = end;
  }
  return blocks;
};

const isSameRow = (first: readonly FloorBlock[], second: readonly FloorBlock[]): boolean =>
  first.length === second.length &&
  first.every(({ width, x, z }, position) => {
    const block = second[position];
    return block?.x === x && block.width === width && block.z === z;
  });

const scaleToTiles = ({ length, width, x, y, z }: FloorBlock): FloorBlock => ({
  x: x / STEPS_PER_TILE,
  y: y / STEPS_PER_TILE,
  z,
  width: width / STEPS_PER_TILE,
  length: length / STEPS_PER_TILE,
});

export const findFloorBlocks = (floorPlan: FloorPlan): readonly FloorBlock[] => {
  const steps = buildFloorSteps(floorPlan);
  const bands: { readonly blocks: readonly FloorBlock[]; length: number }[] = [];
  for (let row = 0; row < steps.length; row += 1) {
    const blocks = findRowBlocks(steps, row);
    const band = bands.at(-1);
    if (band && isSameRow(band.blocks, blocks)) band.length += 1;
    else bands.push({ blocks, length: 1 });
  }
  return bands.flatMap(({ blocks, length }) => blocks.map((block) => scaleToTiles({ ...block, length })));
};
