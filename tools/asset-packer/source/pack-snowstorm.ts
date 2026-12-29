import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { encodeBundle } from './encode-bundle.ts';
import { readHabFiles } from './read-bundle.ts';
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

type Images = (name: string) => Buffer;

const openBundle = async (name: string): Promise<Images> => {
  const files = readHabFiles(await readFile(join(bundleFolder, name)));
  const images = new Map(files.map((file) => [file.name, file.content]));
  return (imageName) => {
    const image = images.get(imageName);
    if (!image) throw new Error(`${name} has no image ${imageName}`);
    return image;
  };
};

const describeIcon = (name: string, png: Buffer): string =>
  `--icon-${name}:url(data:image/png;base64,${png.toString('base64')})`;

const stackFrames = (images: Images, names: readonly string[]) =>
  stackPictures(new Map(names.map((name) => [name, readPng(images(name))])));

const packStylesheet = (images: Images): string => {
  const icons = Object.entries(SNOWSTORM_ICONS).map(([name, image]) => describeIcon(name, stripPng(images(image))));
  const lessons = Object.entries(SNOWSTORM_LESSONS).map(([name, frames]) =>
    describeIcon(name, writePng(stackFrames(images, frames).picture)),
  );
  return `@layer theme{:root{${[...icons, ...lessons].join(';')}}}`;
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
  openBundle('habbo-games-com.hab'),
  openBundle('habbo-room-object-visualization-lib.hab'),
]);
await Promise.all(['packed', 'furniture'].map((folder) => mkdir(join(assetFolder, folder), { recursive: true })));
const snowball = await packSnowball(arenaImages);
await Promise.all([
  writeFile(join(assetFolder, 'packed', 'snowstorm.css'), packStylesheet(gameImages)),
  writeFile(join(assetFolder, 'furniture', `${SNOWBALL_NAME}.volt`), snowball),
]);
console.log(`Packed ${Object.keys(SNOWSTORM_ICONS).length} icons and the snowball`);
