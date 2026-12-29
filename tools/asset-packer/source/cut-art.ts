import { readFile, writeFile } from 'node:fs/promises';
import { readHabFiles } from './read-bundle.ts';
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
    position < tint.rows * picture.width ? tintPixel(pixel, tint) : pixel,
  ),
});

const writeImage = (png: Buffer): string => `url(data:image/png;base64,${png.toString('base64')})`;

const cutImage = (sheet: Buffer, region: Region | undefined, tint: SkinTint | undefined): string => {
  if (!region && !tint) return writeImage(stripPng(sheet));
  const whole = readPng(sheet);
  const picture = region ? cutRegion(whole, region) : whole;
  return writeImage(writePng(tint ? tintPicture(picture, tint) : picture));
};

export const cutArt = async (bundlePath: string, { icons, parts }: ArtList): Promise<readonly string[]> => {
  const files = new Map(readHabFiles(await readFile(bundlePath)).map(({ content, name }) => [name, content]));
  const findSheet = (name: string): Buffer => {
    const sheet = files.get(name);
    if (!sheet) throw new Error(`The bundle has no image ${name}`);
    return sheet;
  };
  const describePart = ({ name, region, sheet, slices, tint }: SkinPart): string => {
    const widths = slices.map((slice) => `${slice}px`).join(' ');
    return `--art-${name}:${cutImage(findSheet(sheet), region, tint)} ${slices.join(' ')} fill/${widths}`;
  };
  const describeIcon = ({ name, region, sheet, tint }: SkinIcon): string =>
    `--icon-${name}:${cutImage(findSheet(sheet), region, tint)}`;
  return [...parts.map(describePart), ...icons.map(describeIcon)];
};

export const writeArt = (path: string, declarations: readonly string[]): Promise<void> =>
  writeFile(path, `@layer theme{:root{${declarations.join(';')}}}`);
