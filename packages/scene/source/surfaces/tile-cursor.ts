import type { Position } from '@volt/world';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';

const CURSOR_DEPTH = 2.9 * DEPTH_PER_TILE;
const RING_DEPTH = -0.1 * DEPTH_PER_TILE;

const placeCursor = (position: Position, asset: SpriteAsset, depth: number): Sprite => ({
  ...projectPosition(position),
  depth: measureDepth(position) + depth,
  images: [{ ...asset, tint: 0xffffff, alpha: 1, blend: 'normal' }],
  owner: undefined,
});

export const placeTileCursor = (position: Position, asset: SpriteAsset): Sprite =>
  placeCursor(position, asset, CURSOR_DEPTH);

export const placeSeatRing = (position: Position, asset: SpriteAsset): Sprite =>
  placeCursor(position, asset, RING_DEPTH);
