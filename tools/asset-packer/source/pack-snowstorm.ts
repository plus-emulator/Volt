import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { writeArt, writeImage } from './cut-art.ts';
import { encodeBundle } from './encode-bundle.ts';
import { type Images, openImages } from './open-images.ts';
import { readPng } from './read-png.ts';
import {
  SNOWBALL_BUNDLE,
  SNOWBALL_FRAMES,
  SNOWBALL_NAME,
  SNOWSTORM_ICONS,
  SNOWSTORM_LESSONS,
} from './snowstorm-art.ts';
import { stackPictures } from './stack-pictures.ts';
import { stripPng } from './strip-png.ts';
import { writePng } from './write-png.ts';

const [bundleFolder, assetFolder] = process.argv.slice(2);
if (!bundleFolder || !assetFolder) throw new Error('Usage: pack-snowstorm <folder with bundles> <asset folder>');

const describeIcon = (name: string, png: Buffer): string => `--icon-${name}:${writeImage(png)}`;

const stackFrames = (images: Images, names: readonly string[]) =>
  stackPictures(new Map(names.map((name) => [name, readPng(images(name))])));

const describeIcons = (images: Images): readonly string[] => {
  const icons = Object.entries(SNOWSTORM_ICONS).map(([name, image]) => describeIcon(name, stripPng(images(image))));
  const lessons = Object.entries(SNOWSTORM_LESSONS).map(([name, frames]) =>
    describeIcon(name, writePng(stackFrames(images, frames).picture)),
  );
  return [...icons, ...lessons];
};

const packSnowball = (images: Images): Promise<Buffer> => {
  const { frames, picture } = stackFrames(images, SNOWBALL_FRAMES);
  const spritesheet = {
    frames: Object.fromEntries(
      SNOWBALL_FRAMES.map((image, number) => [`${SNOWBALL_NAME}_${SNOWBALL_NAME}_32_a_0_${number}`, frames[image]]),
    ),
  };
  return encodeBundle({ name: SNOWBALL_NAME, picture, description: { ...SNOWBALL_BUNDLE, spritesheet } });
};

const [gameImages, arenaImages] = await Promise.all([
  openImages(join(bundleFolder, 'habbo-games-com.hab')),
  openImages(join(bundleFolder, 'habbo-room-object-visualization-lib.hab')),
]);
await Promise.all(['packed', 'furniture'].map((folder) => mkdir(join(assetFolder, folder), { recursive: true })));
const snowball = await packSnowball(arenaImages);
await Promise.all([
  writeArt(join(assetFolder, 'packed', 'snowstorm.css'), describeIcons(gameImages)),
  writeFile(join(assetFolder, 'furniture', `${SNOWBALL_NAME}.volt`), snowball),
]);
console.log(`Packed ${Object.keys(SNOWSTORM_ICONS).length} icons and the snowball`);
