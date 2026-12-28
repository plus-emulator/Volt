import type { SpriteImage } from '../sprite.ts';

const FULL_CHANNEL = 0xff;
const ALPHA_MASK = 0xff000000;
const WHITE = 0xffffff;

interface Canvas {
  readonly pixels: Uint32Array;
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

const tintPixel = (pixel: number, tint: number): number => {
  const red = ((pixel & FULL_CHANNEL) * ((tint >> 16) & FULL_CHANNEL)) / FULL_CHANNEL;
  const green = (((pixel >> 8) & FULL_CHANNEL) * ((tint >> 8) & FULL_CHANNEL)) / FULL_CHANNEL;
  const blue = (((pixel >> 16) & FULL_CHANNEL) * (tint & FULL_CHANNEL)) / FULL_CHANNEL;
  return (pixel & ALPHA_MASK) | Math.round(red) | (Math.round(green) << 8) | (Math.round(blue) << 16);
};

const stampImage = ({ left, pixels, top, width }: Canvas, image: SpriteImage): void => {
  const { frame, isFlipped, offsetX, offsetY, tint } = image;
  const { colorIndexes, palette, width: sheetWidth } = frame.sheet;
  const colors = Array.from(palette, (color) => tintPixel(color, tint));
  for (let row = 0; row < frame.height; row += 1) {
    const source = (frame.y + row) * sheetWidth + frame.x;
    const target = (offsetY - top + row) * width + offsetX - left;
    for (let column = 0; column < frame.width; column += 1) {
      const color = colors[colorIndexes[source + column] ?? 0] ?? 0;
      if (color & ALPHA_MASK) pixels[target + (isFlipped ? frame.width - 1 - column : column)] = color;
    }
  }
};

export const mergeImages = (images: readonly SpriteImage[]): SpriteImage => {
  const left = Math.min(...images.map(({ offsetX }) => offsetX));
  const top = Math.min(...images.map(({ offsetY }) => offsetY));
  const width = Math.max(...images.map(({ frame, offsetX }) => offsetX + frame.width)) - left;
  const height = Math.max(...images.map(({ frame, offsetY }) => offsetY + frame.height)) - top;
  const pixels = new Uint32Array(width * height);
  for (const image of images) stampImage({ pixels, left, top, width }, image);
  const palette = [...new Set(pixels)];
  const indexByColor = new Map(palette.map((color, colorIndex) => [color, colorIndex]));
  const colorIndexes = Uint16Array.from(pixels, (color) => indexByColor.get(color) ?? 0);
  return {
    frame: { sheet: { width, colorIndexes, palette }, x: 0, y: 0, width, height },
    offsetX: left,
    offsetY: top,
    isFlipped: false,
    tint: WHITE,
    alpha: 1,
    blend: 'normal',
  };
};
