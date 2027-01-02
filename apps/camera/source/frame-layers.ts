import type { Point, SceneLayer, Sprite, SpriteRun } from '@volt/scene';

export interface PhotoFrame extends Point {
  readonly width: number;
  readonly height: number;
}

const isInFrame = ({ images, x, y }: Sprite, photo: PhotoFrame): boolean =>
  images.some(
    ({ frame, offsetX, offsetY }) =>
      x + offsetX < photo.x + photo.width &&
      x + offsetX + frame.width > photo.x &&
      y + offsetY < photo.y + photo.height &&
      y + offsetY + frame.height > photo.y,
  );

const frameRun = ({ end, sprites, start }: SpriteRun, photo: PhotoFrame): SpriteRun => {
  const framed = sprites.slice(start, end).filter((sprite) => isInFrame(sprite, photo));
  return { sprites: framed, start: 0, end: framed.length };
};

export const frameLayers = (layers: readonly SceneLayer[], photo: PhotoFrame): readonly SceneLayer[] =>
  layers.map((layer) => ({ ...layer, spriteRuns: layer.spriteRuns.map((run) => frameRun(run, photo)) }));
