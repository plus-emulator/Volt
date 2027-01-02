import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { type Images, openImages } from './open-images.ts';
import { type Picture, readPng } from './read-png.ts';
import type { Region, SkinIcon, SkinPart, SkinTint } from './skin-parts.ts';
import { stripPng } from './strip-png.ts';
import { writePng } from './write-png.ts';

export interface ArtList {
  readonly parts: readonly SkinPart[];
  readonly icons: readonly SkinIcon[];
}

const FULL_CHANNEL = 255;

const cutRegion = ({ pixels, width: sheetWidth }: Picture, [left, top, width, height]: Region): Picture => ({
  width,
  height,
  pixels: Uint32Array.from({ length: width * height }, (_pixel, position) => {
    const row = top + Math.floor(position / width);
    return pixels[row * sheetWidth + left + (position % width)] ?? 0;
  }),
});

const tintPixel = (pixel: number, { color }: SkinTint): number =>
  color.reduce((tinted, strength, channel) => {
    const shift = channel * 8;
    const level = (pixel >>> shift) & FULL_CHANNEL;
    return tinted | (Math.round((level * strength) / FULL_CHANNEL) << shift);
  }, pixel & 0xff_00_00_00);

const tintPicture = (picture: Picture, tint: SkinTint): Picture => ({
  ...picture,
  pixels: picture.pixels.map((pixel, position) =>
    position < (tint.rows ?? picture.height) * picture.width ? tintPixel(pixel, tint) : pixel,
  ),
});

const mixChannel = (level: number, light: number, opacity: number): number =>
  Math.round((light * opacity) / FULL_CHANNEL) + ((level * (FULL_CHANNEL + 1 - opacity)) >>> 8);

const shinePixel = (pixel: number, light: number): number => {
  const opacity = light >>> 24;
  return [0, 8, 16].reduce(
    (mixed, shift) =>
      mixed | (mixChannel((pixel >>> shift) & FULL_CHANNEL, (light >>> shift) & FULL_CHANNEL, opacity) << shift),
    pixel & 0xff_00_00_00,
  );
};

const shinePicture = (picture: Picture, shine: Picture): Picture => ({
  ...picture,
  pixels: picture.pixels.map((pixel, position) => shinePixel(pixel, shine.pixels[position] ?? 0)),
});

const coverPicture = (picture: Picture, cover: Picture, top: number): Picture => ({
  ...picture,
  pixels: picture.pixels.map((pixel, position) => {
    const covering = cover.pixels[position - top * picture.width] ?? 0;
    return covering >>> 24 ? covering : pixel;
  }),
});

const fadePicture = (picture: Picture, opacity: number): Picture => ({
  ...picture,
  pixels: picture.pixels.map((pixel) => (Math.round((pixel >>> 24) * opacity) << 24) | (pixel & 0xff_ff_ff)),
});

type Cut = Pick<SkinIcon, 'region' | 'tint' | 'shine' | 'opacity'> & Pick<SkinPart, 'cover'>;

const dressPicture = (whole: Picture, { cover, region, shine, tint }: Cut): Picture => {
  const picture = region ? cutRegion(whole, region) : whole;
  const color = (plain: Picture): Picture => {
    const tinted = tint ? tintPicture(plain, tint) : plain;
    return shine ? shinePicture(tinted, cutRegion(whole, shine)) : tinted;
  };
  if (!cover) return color(picture);
  const layCover = (bare: Picture): Picture => coverPicture(bare, cutRegion(whole, cover.region), cover.top);
  return cover.hasOwnColor ? layCover(color(picture)) : color(layCover(picture));
};

export const cutPng = (sheet: Buffer, region: Region): Buffer => writePng(cutRegion(readPng(sheet), region));

export const writeImage = (png: Buffer): string => `url(data:image/png;base64,${png.toString('base64')})`;

const cutImage = (sheet: Buffer, cut: Cut): string => {
  if (!cut.region && !cut.tint && !cut.opacity) return writeImage(stripPng(sheet));
  const picture = dressPicture(readPng(sheet), cut);
  return writeImage(writePng(cut.opacity ? fadePicture(picture, cut.opacity) : picture));
};

export const cutArt = async (bundlePath: string, { icons, parts }: ArtList): Promise<readonly string[]> => {
  const findSheet = await openImages(bundlePath);
  const otherBundles = new Set(icons.flatMap(({ bundle }) => (bundle ? [bundle] : [])));
  const findOtherSheets = new Map(
    await Promise.all(
      [...otherBundles].map(
        async (bundle): Promise<[string, Images]> => [bundle, await openImages(join(dirname(bundlePath), bundle))],
      ),
    ),
  );
  const describePart = ({ name, sheet, slices, ...cut }: SkinPart): string => {
    const widths = slices.map((slice) => `${slice}px`).join(' ');
    return `--art-${name}:${cutImage(findSheet(sheet), cut)} ${slices.join(' ')} fill/${widths}`;
  };
  const describeIcon = ({ bundle, name, sheet, ...cut }: SkinIcon): string => {
    const findIconSheet = (bundle && findOtherSheets.get(bundle)) || findSheet;
    return `--icon-${name}:${cutImage(findIconSheet(sheet), cut)}`;
  };
  return [...parts.map(describePart), ...icons.map(describeIcon)];
};

export const writeArt = (path: string, declarations: readonly string[], scope = ':root'): Promise<void> =>
  writeFile(path, `@layer theme{${scope}{${declarations.join(';')}}}`);
