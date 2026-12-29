import type { Frame } from './sprite.ts';

const MOST_SHORT_INDEXES = 0x10000;

export const indexPixels = (pixels: Uint32Array, width: number): Frame => {
  const palette = [...new Set(pixels)];
  const indexByColor = new Map(palette.map((color, colorIndex) => [color, colorIndex]));
  const readIndex = (color: number): number => indexByColor.get(color) ?? 0;
  const colorIndexes =
    palette.length > MOST_SHORT_INDEXES ? Uint32Array.from(pixels, readIndex) : Uint16Array.from(pixels, readIndex);
  return { sheet: { width, colorIndexes, palette }, x: 0, y: 0, width, height: pixels.length / width };
};
