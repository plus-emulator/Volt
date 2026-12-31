import type { Sprite } from './sprite.ts';

export interface Bounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const joinBounds = (first: Bounds, second: Bounds): Bounds => ({
  left: Math.min(first.left, second.left),
  top: Math.min(first.top, second.top),
  right: Math.max(first.right, second.right),
  bottom: Math.max(first.bottom, second.bottom),
});

export const measureBounds = (sprites: readonly Sprite[]): Bounds | undefined => {
  let bounds: Bounds | undefined;
  for (const { images, x, y } of sprites) {
    for (const { frame, offsetX, offsetY } of images) {
      const left = x + offsetX;
      const top = y + offsetY;
      const image = { left, top, right: left + frame.width, bottom: top + frame.height };
      bounds = bounds ? joinBounds(bounds, image) : image;
    }
  }
  return bounds;
};
