import type { Point } from './projection.ts';
import type { Frame, Sprite, SpriteImage, SpriteOwner } from './sprite.ts';

export type OpacityTest = (frame: Frame, x: number, y: number) => boolean;

const hasOpaquePixel = ({ x, y }: Point, image: SpriteImage, isOpaque: OpacityTest): boolean => {
  const { blend, frame, isFlipped, offsetX, offsetY } = image;
  const column = Math.floor(x - offsetX);
  const row = Math.floor(y - offsetY);
  if (blend !== 'normal' || column < 0 || row < 0 || column >= frame.width || row >= frame.height) return false;
  return isOpaque(frame, isFlipped ? frame.width - 1 - column : column, row);
};

export const findSpriteOwner = (
  sprites: readonly Sprite[],
  point: Point,
  isOpaque: OpacityTest,
): SpriteOwner | undefined =>
  sprites.findLast(({ images, owner, x, y }) => {
    const spritePoint = { x: point.x - x, y: point.y - y };
    return owner !== undefined && images.some((image) => hasOpaquePixel(spritePoint, image, isOpaque));
  })?.owner;
