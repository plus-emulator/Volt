import { mapNumberedEntries, readNumber } from '../json-object.ts';

const ALPHA_MASK = 0xff000000;
const CHANNEL_MASK = 0xff;
const GREEN_SHIFT = 8;
const BLUE_SHIFT = 16;

export type ColorPalette = readonly number[];

const packColor = (channels: unknown): number => {
  const [red = 0, green = 0, blue = 0] = Array.isArray(channels) ? channels.map(Number) : [];
  return red | (green << GREEN_SHIFT) | (blue << BLUE_SHIFT);
};

export const readColorPalettes = (palettes: unknown): ReadonlyMap<number, ColorPalette> =>
  mapNumberedEntries(palettes, ({ rgb }) => (Array.isArray(rgb) ? rgb.map(packColor) : []));

export interface BreedColors {
  readonly first: string;
  readonly second: string;
  readonly breedNumber: number;
  readonly colorTag: number;
}

const COLOR = /^[\da-f]{6}$/i;
const WHITE = 'ffffff';
const NO_COLOR_TAG = -1;

const readColor = (color: unknown, fallback: string): string =>
  typeof color === 'string' && COLOR.test(color) ? color : fallback;

export const readBreedColors = (palettes: unknown): ReadonlyMap<number, BreedColors> =>
  mapNumberedEntries(palettes, ({ breed, color1, color2, colorTag }) => {
    const first = readColor(color1, WHITE);
    return {
      first,
      second: readColor(color2, first),
      breedNumber: readNumber(breed, 0),
      colorTag: readNumber(colorTag, NO_COLOR_TAG),
    };
  });

const FIRST_BREED = 1;

export const readCoats = (palettes: unknown): ReadonlyMap<number, number> =>
  new Map(
    [...mapNumberedEntries(palettes, ({ breed, colorTag }) => ({ breed, coat: readNumber(colorTag, -1) }))]
      .filter(([, { breed }]) => breed === FIRST_BREED)
      .map(([paletteNumber, { coat }]) => [coat, paletteNumber]),
  );

export const recolorPalette = (palette: ArrayLike<number>, colors: ColorPalette): Uint32Array =>
  Uint32Array.from(palette, (color) => (color & ALPHA_MASK) | (colors[(color >>> GREEN_SHIFT) & CHANNEL_MASK] ?? 0));
