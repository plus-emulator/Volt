import type { PixelSheet } from './sprite.ts';

const FULL_CHANNEL = 0xff;
const ALPHA_MASK = 0xff000000;

const tintPixel = (pixel: number, tint: number): number => {
  const red = ((pixel & FULL_CHANNEL) * ((tint >> 16) & FULL_CHANNEL)) / FULL_CHANNEL;
  const green = (((pixel >> 8) & FULL_CHANNEL) * ((tint >> 8) & FULL_CHANNEL)) / FULL_CHANNEL;
  const blue = (((pixel >> 16) & FULL_CHANNEL) * (tint & FULL_CHANNEL)) / FULL_CHANNEL;
  return (pixel & ALPHA_MASK) | Math.round(red) | (Math.round(green) << 8) | (Math.round(blue) << 16);
};

export const tintPalette = (palette: PixelSheet['palette'], tint: number): readonly number[] =>
  Array.from(palette, (color) => tintPixel(color, tint));
