import type { ColorIndexes } from './asset-bundle.ts';
import type { FrameSize } from './frame-sizes.ts';

interface FramePixels {
  readonly width: number;
  readonly colorIndexes: ColorIndexes;
}

const BITS_PER_BYTE = 8;
export const BYTES_PER_COLOR = 4;

export const unpackPalette = (planes: Uint8Array): Uint32Array<ArrayBuffer> => {
  const colorCount = planes.length / BYTES_PER_COLOR;
  const channels = new Uint8Array(planes.length);
  for (let channel = 0; channel < BYTES_PER_COLOR; channel += 1) {
    let level = 0;
    for (let color = 0; color < colorCount; color += 1) {
      level += planes[channel * colorCount + color] ?? 0;
      channels[color * BYTES_PER_COLOR + channel] = level;
    }
  }
  return new Uint32Array(channels.buffer);
};

export const createColorIndexes = (pixelCount: number, colorCount: number): ColorIndexes => {
  if (colorCount <= 2 ** 8) return new Uint8Array(pixelCount);
  return colorCount <= 2 ** 16 ? new Uint16Array(pixelCount) : new Uint32Array(pixelCount);
};

const placeColumns = (columns: Uint8Array, shift: number, frame: FramePixels): void => {
  const { colorIndexes, width } = frame;
  let position = 0;
  for (let column = 0; column < width; column += 1) {
    for (let pixel = column; pixel < colorIndexes.length; pixel += width) {
      colorIndexes[pixel] = (colorIndexes[pixel] ?? 0) | ((columns[position] ?? 0) << shift);
      position += 1;
    }
  }
};

export const unpackPixels = (
  planes: Uint8Array,
  frameSizes: readonly FrameSize[],
  colorIndexes: ColorIndexes,
): void => {
  let position = 0;
  for (let shift = 0; position < planes.length; shift += BITS_PER_BYTE) {
    let frameStart = 0;
    for (const { height, width } of frameSizes) {
      const pixelCount = width * height;
      const frame = { width, colorIndexes: colorIndexes.subarray(frameStart, frameStart + pixelCount) };
      placeColumns(planes.subarray(position, position + pixelCount), shift, frame);
      frameStart += pixelCount;
      position += pixelCount;
    }
  }
};
