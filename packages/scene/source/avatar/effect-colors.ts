import { type JsonObject, readNumber, readText } from '../json-object.ts';
import type { SpriteImage } from '../sprite.ts';
import { mergeImages } from './merge-images.ts';

const HEX_RADIX = 16;
const FULL_CHANNEL = 0xff;
const ALPHA_MASK = 0xff000000;
const RED_WEIGHT = 0.299;
const GREEN_WEIGHT = 0.587;
const BLUE_WEIGHT = 0.114;
const GHOST_INK = 37;
const GHOST_OPACITY = 0.5;

type Channels = readonly [red: number, green: number, blue: number];
export type FigureRecolorer = (image: SpriteImage) => SpriteImage;

const readChannels = (color: unknown): Channels => {
  const code = Number.parseInt(readText(color, '').replace('#', ''), HEX_RADIX);
  return [(code >> 16) & FULL_CHANNEL, (code >> 8) & FULL_CHANNEL, code & FULL_CHANNEL];
};

const measureBrightness = (pixel: number): number => {
  const red = pixel & FULL_CHANNEL;
  const green = (pixel >> 8) & FULL_CHANNEL;
  const blue = (pixel >> 16) & FULL_CHANNEL;
  return (red * RED_WEIGHT + green * GREEN_WEIGHT + blue * BLUE_WEIGHT) / FULL_CHANNEL;
};

const blendChannels = (dark: Channels, light: Channels, share: number): number => {
  const [red, green, blue] = dark.map((channel, position) =>
    Math.round(channel + ((light[position] ?? channel) - channel) * share),
  );
  return (red ?? 0) | ((green ?? 0) << 8) | ((blue ?? 0) << 16);
};

const shadeFigure =
  (dark: Channels, light: Channels): FigureRecolorer =>
  (image) => {
    const { frame } = image;
    const palette = Uint32Array.from(
      frame.sheet.palette,
      (pixel) => (pixel & ALPHA_MASK) | blendChannels(dark, light, measureBrightness(pixel)),
    );
    return { ...image, frame: { ...frame, sheet: { ...frame.sheet, palette } } };
  };

const SILHOUETTE_ALPHA = 150 / FULL_CHANNEL;

export const BLOCKED_SILHOUETTE: FigureRecolorer = (image) => ({ ...image, tint: 0x666666, alpha: SILHOUETTE_ALPHA });
export const STAND_IN_SILHOUETTE: FigureRecolorer = (image) => ({ ...image, tint: 0xffffff, alpha: SILHOUETTE_ALPHA });

export const readRecolorer = (colors: JsonObject | undefined): FigureRecolorer | undefined => {
  if (!colors) return undefined;
  if (readNumber(colors['ink'], 0) === GHOST_INK) return (image) => ({ ...image, alpha: GHOST_OPACITY });
  return shadeFigure(readChannels(colors['background']), readChannels(colors['foreground']));
};

export const recolorFigure = (
  images: readonly SpriteImage[],
  recolor: FigureRecolorer | undefined,
): readonly SpriteImage[] => (recolor && images.length > 0 ? [recolor(mergeImages(images))] : images);
