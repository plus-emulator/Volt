import type { Position } from '@volt/world';
import type { PositionedFurniture } from '../furniture/compose-furniture.ts';
import type { FurnitureSize } from '../furniture/furniture-art.ts';
import { HEIGHT_UNIT, projectPosition, TILE_HALF_HEIGHT, TILE_HALF_WIDTH } from '../projection.ts';
import type { Sprite } from '../sprite.ts';
import type { LightShape } from './lamp-light.ts';

const LEFT_WALL_ROTATION = 2;
const HALF_TURN = 4;
const QUARTER_TURN = 2;
const FLAT_HEIGHT = 0.2;
const NARROWEST_FILL = 0.25;
const WIDEST_FILL = 0.94;
const BODY_RADIUS = 0.3;
const LOWEST_BODY = 0.5;
const HIGHEST_BODY = 3;
const FACING_UP: Position = { x: 0, y: 0, z: 1 };
const FACING_EAST: Position = { x: 1, y: 0, z: 0 };
const FACING_SOUTH: Position = { x: 0, y: 1, z: 0 };

interface Outline {
  readonly left: number;
  readonly right: number;
  readonly top: number;
}

const clamp = (value: number, lowest: number, highest: number): number => Math.min(Math.max(value, lowest), highest);

const outline = (sprites: readonly Sprite[], position: Position, faintestAlpha: number): Outline => {
  const anchor = projectPosition(position);
  let left = 0;
  let right = 0;
  let top = 0;
  for (const { images, x, y } of sprites) {
    for (const { alpha, blend, frame, offsetX, offsetY } of images) {
      if (alpha < faintestAlpha || blend === 'add') continue;
      const start = x - anchor.x + offsetX;
      left = Math.min(left, start);
      right = Math.max(right, start + frame.width);
      top = Math.min(top, y - anchor.y + offsetY);
    }
  }
  return { left, right, top };
};

const centerFurniture = ({ x, y, z }: Position, width: number, length: number): Position => ({
  x: x + (width - 1) / 2,
  y: y + (length - 1) / 2,
  z,
});

export const shapeFloorFurniture = (
  { position, rotation }: PositionedFurniture,
  size: FurnitureSize,
  sprites: readonly Sprite[],
): LightShape => {
  const isTurned = rotation % HALF_TURN === QUARTER_TURN;
  const width = isTurned ? size.length : size.width;
  const length = isTurned ? size.width : size.length;
  const { left, right, top } = outline(sprites, position, 0.5);
  const height = (-TILE_HALF_HEIGHT - top) / HEIGHT_UNIT;
  const place = centerFurniture(position, width, length);
  if (height < FLAT_HEIGHT) return { kind: 'flat', place, size: FACING_UP };
  const fill = clamp((right - left) / ((width + length) * TILE_HALF_WIDTH), NARROWEST_FILL, WIDEST_FILL) / 2;
  return { kind: 'box', place, size: { x: width * fill, y: length * fill, z: height } };
};

export const shapeWallFurniture = ({ position, rotation }: PositionedFurniture): LightShape => ({
  kind: 'flat',
  place: position,
  size: rotation === LEFT_WALL_ROTATION ? FACING_EAST : FACING_SOUTH,
});

export const shapeBody = (place: Position, sprites: readonly Sprite[]): LightShape => {
  const height = clamp(-outline(sprites, place, 1).top / HEIGHT_UNIT, LOWEST_BODY, HIGHEST_BODY);
  return { kind: 'body', place, size: { x: BODY_RADIUS, y: BODY_RADIUS, z: height } };
};
