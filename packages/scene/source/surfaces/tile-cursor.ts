import type { Position } from '@volt/world';
import { DEPTH_PER_TILE, measureDepth, projectPosition } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { SpriteAsset } from '../sprite-asset.ts';

const CURSOR_DEPTH = 2.9 * DEPTH_PER_TILE;

export const placeTileCursor = (position: Position, asset: SpriteAsset): Sprite => ({
  ...projectPosition(position),
  depth: measureDepth(position) + CURSOR_DEPTH,
  images: [{ ...asset, tint: 0xffffff, alpha: 1, blend: 'normal' }],
  owner: undefined,
});
