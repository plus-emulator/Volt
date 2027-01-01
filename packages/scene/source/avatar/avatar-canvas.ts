import { ChangedFrames } from '../changed-frames.ts';
import type { SpriteImage } from '../sprite.ts';

export interface AvatarCanvas {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const UPRIGHT_CANVAS: AvatarCanvas = { left: -45, top: -114, right: 45, bottom: 16 };
export const LYING_CANVAS: AvatarCanvas = { left: -64, top: -64, right: 64, bottom: 16 };
export const FALLEN_CANVAS: AvatarCanvas = { left: -96, top: -64, right: 96, bottom: 56 };

const cutFrames = new ChangedFrames();

export const cutToCanvas = (image: SpriteImage, canvas: AvatarCanvas): readonly SpriteImage[] => {
  const { frame, isFlipped, offsetX, offsetY } = image;
  const left = Math.max(offsetX, canvas.left);
  const top = Math.max(offsetY, canvas.top);
  const width = Math.min(offsetX + frame.width, canvas.right) - left;
  const height = Math.min(offsetY + frame.height, canvas.bottom) - top;
  if (width <= 0 || height <= 0) return [];
  if (width === frame.width && height === frame.height) return [image];
  const x = frame.x + (isFlipped ? offsetX + frame.width - left - width : left - offsetX);
  const y = frame.y + top - offsetY;
  const cutFrame = cutFrames.find(frame, `${x},${y},${width},${height}`, () => ({ ...frame, x, y, width, height }));
  return [{ ...image, frame: cutFrame, offsetX: left, offsetY: top }];
};
