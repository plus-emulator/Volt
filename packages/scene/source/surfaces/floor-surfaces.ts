import type { FloorPlan, Tile } from '@volt/world';
import { type FloorBlock, findFloorBlocks } from './floor-blocks.ts';
import { projectVector } from '../projection.ts';
import { PIXELS_PER_TILE, type Surface, shade, TILE_RADIUS } from './surface.ts';
import type { Pattern } from './surface-patterns.ts';

const LEFT_EDGE_BRIGHTNESS = 0xdddddd;
const RIGHT_EDGE_BRIGHTNESS = 0xbbbbbb;

const buildTop = ({ length, width, x, y, z }: FloorBlock, { frame, tint }: Pattern): Surface => ({
  origin: projectVector(x - TILE_RADIUS, y - TILE_RADIUS, z),
  across: projectVector(width, 0, 0),
  down: projectVector(0, length, 0),
  frame,
  textureX: x * PIXELS_PER_TILE,
  textureY: y * PIXELS_PER_TILE,
  textureWidth: width * PIXELS_PER_TILE,
  textureHeight: length * PIXELS_PER_TILE,
  tint,
  plane: { facing: 'up', offset: z },
});

const buildEdges = (block: FloorBlock, { frame, tint }: Pattern, thickness: number): readonly Surface[] => {
  const { length, width, x, y, z } = block;
  const front = y + length - TILE_RADIUS;
  const edge = {
    down: projectVector(0, 0, -thickness),
    frame,
    textureY: 0,
    textureHeight: thickness * PIXELS_PER_TILE,
  };
  return [
    {
      ...edge,
      origin: projectVector(x - TILE_RADIUS, front, z),
      across: projectVector(width, 0, 0),
      textureX: x * PIXELS_PER_TILE,
      textureWidth: width * PIXELS_PER_TILE,
      tint: shade(tint, LEFT_EDGE_BRIGHTNESS),
      plane: { facing: 'south', offset: front },
    },
    {
      ...edge,
      origin: projectVector(x + width - TILE_RADIUS, front, z),
      across: projectVector(0, -length, 0),
      textureX: 0,
      textureWidth: length * PIXELS_PER_TILE,
      tint: shade(tint, RIGHT_EDGE_BRIGHTNESS),
      plane: { facing: 'east', offset: x + width - TILE_RADIUS },
    },
  ];
};

export const buildTile = ({ x, y }: Tile, z: number, pattern: Pattern): Surface =>
  buildTop({ x, y, z, width: 1, length: 1 }, pattern);

export const buildFloorSurfaces = (floorPlan: FloorPlan, pattern: Pattern, thickness: number): readonly Surface[] =>
  findFloorBlocks(floorPlan).flatMap((block) => [...buildEdges(block, pattern, thickness), buildTop(block, pattern)]);
