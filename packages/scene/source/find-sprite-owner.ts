import type { Point } from './projection.ts';
import type { Frame, Sprite, SpriteImage, SpriteOwner } from './sprite.ts';

const HALF_OPAQUE = 128;
const ALPHA_SHIFT = 24;

export const isOpaque = ({ sheet, x: left, y: top }: Frame, x: number, y: number): boolean => {
  const colorIndex = sheet.colorIndexes[(top + y) * sheet.width + left + x] ?? 0;
  return (sheet.palette[colorIndex] ?? 0) >>> ALPHA_SHIFT >= HALF_OPAQUE;
};

const hasOpaquePixel = ({ x, y }: Point, image: SpriteImage): boolean => {
  const { blend, frame, isFlipped, offsetX, offsetY } = image;
  const column = Math.floor(x - offsetX);
  const row = Math.floor(y - offsetY);
  if (blend !== 'normal' || column < 0 || row < 0 || column >= frame.width || row >= frame.height) return false;
  return isOpaque(frame, isFlipped ? frame.width - 1 - column : column, row);
};

export const findSpriteOwner = (sprites: readonly Sprite[], point: Point): SpriteOwner | undefined =>
  sprites.findLast(({ images, owner, x, y }) => {
    const spritePoint = { x: point.x - x, y: point.y - y };
    return owner !== undefined && images.some((image) => hasOpaquePixel(spritePoint, image));
  })?.owner;
