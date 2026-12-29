import type { Position } from '@volt/world';
import { projectPosition } from './projection.ts';
import type { Sprite } from './sprite.ts';

export interface Outline {
  readonly left: number;
  readonly right: number;
  readonly top: number;
}

export const outline = (sprites: readonly Sprite[], position: Position, faintestAlpha: number): Outline => {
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
