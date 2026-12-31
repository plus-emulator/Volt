import type { Picture } from './read-png.ts';

const OUTLINE_WIDTH = 2;
const ALPHA_SHIFT = 24;
const WHITE = 0xffffff;
const NEIGHBOR_SHIFTS = Array.from({ length: 2 * OUTLINE_WIDTH + 1 }, (_shift, position) => position - OUTLINE_WIDTH);

export interface Cutout {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const readPixel = ({ pixels, width: sheetWidth }: Picture, cutout: Cutout, [column, row]: readonly number[]): number =>
  column === undefined || row === undefined || column < 0 || row < 0 || column >= cutout.width || row >= cutout.height
    ? 0
    : (pixels[(cutout.top + row) * sheetWidth + cutout.left + column] ?? 0);

const layOver = (color: number, outlineAlpha: number): number => {
  const alpha = color >>> ALPHA_SHIFT;
  if (alpha === 0) return ((outlineAlpha << ALPHA_SHIFT) | WHITE) >>> 0;
  const blend = (shift: number): number =>
    Math.round((((color >>> shift) & 0xff) * alpha + 0xff * (0xff - alpha)) / 0xff) << shift;
  return ((0xff << ALPHA_SHIFT) | blend(16) | blend(8) | blend(0)) >>> 0;
};

export const cutPicture = (sheet: Picture, cutout: Cutout): Picture => {
  const { height, width } = cutout;
  const pixels = Uint32Array.from({ length: width * height }, (_pixel, position) =>
    readPixel(sheet, cutout, [position % width, Math.floor(position / width)]),
  );
  return { width, height, pixels };
};

export const outlinePicture = (sheet: Picture, cutout: Cutout): Picture => {
  const width = cutout.width + 2 * OUTLINE_WIDTH;
  const height = cutout.height + 2 * OUTLINE_WIDTH;
  const pixels = Uint32Array.from({ length: width * height }, (_pixel, position) => {
    const column = (position % width) - OUTLINE_WIDTH;
    const row = Math.floor(position / width) - OUTLINE_WIDTH;
    const nearbyAlphas = NEIGHBOR_SHIFTS.flatMap((down) =>
      NEIGHBOR_SHIFTS.map((right) => readPixel(sheet, cutout, [column + right, row + down]) >>> ALPHA_SHIFT),
    );
    return layOver(readPixel(sheet, cutout, [column, row]), Math.max(...nearbyAlphas));
  });
  return { width, height, pixels };
};
