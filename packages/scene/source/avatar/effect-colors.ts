import { type JsonObject, readNumber, readText } from '../json-object.ts';
import type { Frame, PixelSheet, SpriteImage } from '../sprite.ts';

const HEX_RADIX = 16;
const FULL_CHANNEL = 0xff;
const ALPHA_MASK = 0xff000000;
const RED_WEIGHT = 0.299;
const GREEN_WEIGHT = 0.587;
const BLUE_WEIGHT = 0.114;
const GHOST_INK = 37;
const GHOST_OPACITY = 0.5;
const WHITE = 0xffffff;

type Channels = readonly [red: number, green: number, blue: number];
export type ImageRecolorer = (image: SpriteImage) => SpriteImage;

const splitTint = (tint: number): Channels => [
  (tint >> 16) & FULL_CHANNEL,
  (tint >> 8) & FULL_CHANNEL,
  tint & FULL_CHANNEL,
];

const splitPixel = (pixel: number): Channels => [
  pixel & FULL_CHANNEL,
  (pixel >> 8) & FULL_CHANNEL,
  (pixel >> 16) & FULL_CHANNEL,
];

const readChannels = (color: unknown): Channels =>
  splitTint(Number.parseInt(readText(color, '').replace('#', ''), HEX_RADIX));

const measureBrightness = (pixel: number, tint: number): number => {
  const [red, green, blue] = splitPixel(pixel);
  const [tintRed, tintGreen, tintBlue] = splitTint(tint);
  const light = red * tintRed * RED_WEIGHT + green * tintGreen * GREEN_WEIGHT + blue * tintBlue * BLUE_WEIGHT;
  return light / FULL_CHANNEL ** 2;
};

const blendChannels = (dark: Channels, light: Channels, share: number): number => {
  const [red, green, blue] = dark.map((channel, position) =>
    Math.round(channel + ((light[position] ?? channel) - channel) * share),
  );
  return (red ?? 0) | ((green ?? 0) << 8) | ((blue ?? 0) << 16);
};

const findOrAdd = <Key, Value>(entries: Map<Key, Value>, key: Key, create: () => Value): Value => {
  const value = entries.get(key) ?? create();
  entries.set(key, value);
  return value;
};

const shadeFigure = (dark: Channels, light: Channels): ImageRecolorer => {
  const sheets = new Map<PixelSheet, Map<number, PixelSheet>>();
  const frames = new Map<Frame, Map<number, Frame>>();
  const shadeSheet = (sheet: PixelSheet, tint: number): PixelSheet => ({
    ...sheet,
    palette: Uint32Array.from(
      sheet.palette,
      (pixel) => (pixel & ALPHA_MASK) | blendChannels(dark, light, measureBrightness(pixel, tint)),
    ),
  });
  return (image) => {
    const sheetsByTint = findOrAdd(sheets, image.frame.sheet, () => new Map<number, PixelSheet>());
    const sheet = findOrAdd(sheetsByTint, image.tint, () => shadeSheet(image.frame.sheet, image.tint));
    const framesByTint = findOrAdd(frames, image.frame, () => new Map<number, Frame>());
    const frame = findOrAdd(framesByTint, image.tint, () => ({ ...image.frame, sheet }));
    return { ...image, frame, tint: WHITE };
  };
};

export const readRecolorer = (colors: JsonObject | undefined): ImageRecolorer => {
  if (!colors) return (image) => image;
  if (readNumber(colors['ink'], 0) === GHOST_INK) return (image) => ({ ...image, alpha: image.alpha * GHOST_OPACITY });
  return shadeFigure(readChannels(colors['background']), readChannels(colors['foreground']));
};
