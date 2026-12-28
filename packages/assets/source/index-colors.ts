import type { PixelSheet } from './asset-bundle.ts';

const chooseIndexArray = (
  colorCount: number,
): Uint8ArrayConstructor | Uint16ArrayConstructor | Uint32ArrayConstructor => {
  if (colorCount <= 2 ** 8) return Uint8Array;
  return colorCount <= 2 ** 16 ? Uint16Array : Uint32Array;
};

export const indexColors = (pixels: Uint32Array, width: number): PixelSheet => {
  const palette = Uint32Array.from(new Set(pixels));
  const indexByColor = new Map(Array.from(palette, (color, colorIndex) => [color, colorIndex]));
  const colorIndexes = new (chooseIndexArray(palette.length))(pixels.length);
  for (const [position, color] of pixels.entries()) colorIndexes[position] = indexByColor.get(color) ?? 0;
  return { width, colorIndexes, palette };
};
