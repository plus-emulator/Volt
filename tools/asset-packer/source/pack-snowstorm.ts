import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { writeArt, writeImage } from './cut-art.ts';
import { encodeBundle } from './encode-bundle.ts';
import { type Images, openImages } from './open-images.ts';
import { type Picture, readPng } from './read-png.ts';
import {
  ARENA_FILMS,
  ARENA_ICONS,
  COUNTDOWN_CELL_SIZE,
  COUNTDOWN_PLACES,
  PREVIEWED_ARENAS,
  SCENERY_ICONS,
  SNOW_WHEEL_FRAMES,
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

const describeIcons = (images: Images, icons: Readonly<Record<string, string>>): readonly string[] =>
  Object.entries(icons).map(([name, image]) => describeIcon(name, stripPng(images(image))));

const describeFilm = (images: Images, name: string, frames: readonly string[]): string =>
  describeIcon(name, writePng(stackFrames(images, frames).picture));

const placeInCell = (picture: Picture, [left, top]: readonly [number, number]): Picture => {
  const size = COUNTDOWN_CELL_SIZE;
  const pixels = new Uint32Array(size * size);
  for (let row = 0; row < picture.height; row += 1) {
    const start = row * picture.width;
    pixels.set(picture.pixels.subarray(start, start + picture.width), (top + row) * size + left);
  }
  return { width: size, height: size, pixels };
};

const describeCountdown = (images: Images): string => {
  const cells = COUNTDOWN_PLACES.map((place, position) => {
    const name = `explosion${String(position + 1).padStart(4, '0')}`;
    return [name, placeInCell(readPng(images(name)), place)] as const;
  });
  return describeIcon('arena-countdown', writePng(stackPictures(new Map(cells)).picture));
};

const describePreviews = (images: Images): Readonly<Record<string, readonly string[]>> =>
  Object.fromEntries(
    PREVIEWED_ARENAS.map((arenaNumber) => [
      `arena-preview-${arenaNumber}.css`,
      [describeIcon(`arena-preview-${arenaNumber}`, stripPng(images(`arena_${arenaNumber}_preview`)))],
    ]),
  );

const describeLessons = (images: Images): Readonly<Record<string, readonly string[]>> =>
  Object.fromEntries(
    Object.entries(SNOWSTORM_LESSONS).map(([name, frames]) => [
      `snowstorm-${name}.css`,
      [describeFilm(images, `lesson-${name}`, frames)],
    ]),
  );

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
const artByFile = {
  'snowstorm.css': [
    ...describeIcons(gameImages, SNOWSTORM_ICONS),
    describeFilm(gameImages, 'snow-wheel', SNOW_WHEEL_FRAMES),
  ],
  'snowstorm-arena.css': [
    ...describeIcons(gameImages, ARENA_ICONS),
    ...Object.entries(ARENA_FILMS).map(([name, frames]) => describeFilm(gameImages, name, frames)),
    describeCountdown(gameImages),
  ],
  'snowstorm-scenery.css': describeIcons(gameImages, SCENERY_ICONS),
  ...describePreviews(gameImages),
  ...describeLessons(gameImages),
};
await Promise.all([
  ...Object.entries(artByFile).map(([fileName, art]) => writeArt(join(assetFolder, 'packed', fileName), art)),
  writeFile(join(assetFolder, 'furniture', `${SNOWBALL_NAME}.volt`), snowball),
]);
console.log(`Packed ${Object.keys(artByFile).length} stylesheets of SnowStorm art and the snowball`);
