import { indexPixels } from '../index-pixels.ts';
import type { Frame, SpriteImage } from '../sprite.ts';
import { tintPalette } from '../tint-palette.ts';
import type { ColorFilter, HighlightFilter, RimFilter } from './highlight-filters.ts';

interface Canvas {
  readonly channels: Float32Array;
  readonly width: number;
  readonly height: number;
}

const CHANNELS = 4;
const FULL = 255;
const ALPHA = 3;
const INNER_STEPS = [-1, 0, 1];
const OUTER_STEPS = [-2, 2];

const clamp = (value: number, most = FULL): number => Math.min(most, Math.max(0, value));

const readCanvas = ({ height, sheet, width, x, y }: Frame, tint: number): Canvas => {
  const colors = tintPalette(sheet.palette, tint);
  const channels = new Float32Array(width * height * CHANNELS);
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const source = (y + Math.floor(pixel / width)) * sheet.width + x + (pixel % width);
    const color = colors[sheet.colorIndexes[source] ?? 0] ?? 0;
    for (let channel = 0; channel < CHANNELS; channel += 1) {
      channels[pixel * CHANNELS + channel] = (color >>> (channel * 8)) & FULL;
    }
  }
  return { channels, width, height };
};

const changeColors = ({ channels }: Canvas, { added, factors, opacity }: ColorFilter): void => {
  for (let place = 0; place < channels.length; place += CHANNELS) {
    for (const [channel, factor] of factors.entries()) {
      channels[place + channel] = clamp((channels[place + channel] ?? 0) * factor + (added[channel] ?? 0));
    }
    channels[place + ALPHA] = (channels[place + ALPHA] ?? 0) * opacity;
  }
};

const blurAlpha = (
  { height, width }: Canvas,
  read: (x: number, y: number) => number,
  { axis, outerWeight }: Pick<RimFilter, 'outerWeight'> & { readonly axis: 'x' | 'y' },
): Float32Array => {
  const weight = INNER_STEPS.length + OUTER_STEPS.length * outerWeight;
  const sum = (x: number, y: number, steps: readonly number[]): number =>
    steps.reduce((total, step) => total + (axis === 'x' ? read(x + step, y) : read(x, y + step)), 0);
  return Float32Array.from({ length: width * height }, (_empty, pixel) => {
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    return Math.floor((sum(x, y, INNER_STEPS) + sum(x, y, OUTER_STEPS) * outerWeight) / weight);
  });
};

const paintRim = (canvas: Canvas, { color, outerWeight, strength }: RimFilter): void => {
  const { channels, height, width } = canvas;
  const isInside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < width && y < height;
  const readAlpha = (x: number, y: number): number =>
    isInside(x, y) ? (channels[(y * width + x) * CHANNELS + ALPHA] ?? 0) : 0;
  const rows = blurAlpha(canvas, readAlpha, { axis: 'x', outerWeight });
  const readRow = (x: number, y: number): number => (isInside(x, y) ? (rows[y * width + x] ?? 0) : 0);
  for (const [pixel, alpha] of blurAlpha(canvas, readRow, { axis: 'y', outerWeight }).entries()) {
    const share = clamp((1 - alpha / FULL) * strength, 1);
    for (const [channel, wanted] of color.entries()) {
      const place = pixel * CHANNELS + channel;
      channels[place] = wanted * share + (channels[place] ?? 0) * (1 - share);
    }
  }
};

export const filterFrame = (
  { frame, tint }: Pick<SpriteImage, 'frame' | 'tint'>,
  filters: readonly HighlightFilter[],
): Frame => {
  const canvas = readCanvas(frame, tint);
  for (const filter of filters) {
    if (filter.kind === 'color') changeColors(canvas, filter);
    else paintRim(canvas, filter);
  }
  return indexPixels(new Uint32Array(Uint8ClampedArray.from(canvas.channels).buffer), frame.width);
};
