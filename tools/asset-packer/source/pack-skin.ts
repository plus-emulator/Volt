import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readHabFiles } from './read-bundle.ts';
import { type Picture, readPng } from './read-png.ts';
import { type Region, SKIN_ICONS, SKIN_PARTS, type SkinIcon, type SkinPart, type SkinTint } from './skin-parts.ts';
import { stripPng } from './strip-png.ts';
import { writePng } from './write-png.ts';

const FULL_CHANNEL = 255;

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-skin <window manager bundle> <output folder>');

const files = new Map(readHabFiles(await readFile(bundlePath)).map(({ content, name }) => [name, content]));

const findSheet = (name: string): Buffer => {
  const sheet = files.get(name);
  if (!sheet) throw new Error(`The bundle has no image ${name}`);
  return sheet;
};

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

const cutImage = (sheet: string, region: Region, tint?: SkinTint): string => {
  const picture = cutRegion(readPng(findSheet(sheet)), region);
  return writeImage(writePng(tint ? tintPicture(picture, tint) : picture));
};

const describePart = ({ name, region, sheet, slices, tint }: SkinPart): string => {
  const widths = slices.map((slice) => `${slice}px`).join(' ');
  return `--art-${name}:${cutImage(sheet, region, tint)} ${slices.join(' ')} fill/${widths}`;
};

const describeIcon = ({ name, region, sheet }: SkinIcon): string =>
  `--icon-${name}:${region ? cutImage(sheet, region) : writeImage(stripPng(findSheet(sheet)))}`;

const declarations = [...SKIN_PARTS.map(describePart), ...SKIN_ICONS.map(describeIcon), '--color-title-bar:#0000'];
await mkdir(outputFolder, { recursive: true });
await writeFile(join(outputFolder, 'skin.css'), `@layer theme{:root{${declarations.join(';')}}}`);
console.log(`Packed ${SKIN_PARTS.length} stretched parts and ${SKIN_ICONS.length} icons`);
