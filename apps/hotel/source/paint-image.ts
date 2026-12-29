import type { SpriteImage } from '@volt/scene';

export const paintImage = ({ frame }: Pick<SpriteImage, 'frame'>): ImageData => {
  const { colorIndexes, palette, width } = frame.sheet;
  const pixels = Uint32Array.from(colorIndexes, (colorIndex) => palette[colorIndex] ?? 0);
  return new ImageData(new Uint8ClampedArray(pixels.buffer), width);
};
