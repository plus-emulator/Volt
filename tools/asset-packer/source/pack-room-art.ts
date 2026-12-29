import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { encodeBundle } from './encode-bundle.ts';
import { type JsonObject, loadJson, readObject } from './read-json.ts';
import { readPng } from './read-png.ts';
import { stackPictures } from './stack-pictures.ts';

const [artFolder, outputFolder] = process.argv.slice(2);
if (!artFolder || !outputFolder) throw new Error('Usage: pack-room-art <renderer art folder> <output folder>');

const ROOM_IMAGE = /^room_(?:(?:floor|wall)_texture_64|door_64|.*_64$)/;
const LANDSCAPE_IMAGE = /landscape_64(?!.*_item_)|_64_.*anim_item/;
const TILE_CURSOR_ORIGIN = { x: 32, y: 19 };
const MARK_IMAGES = {
  typing: 'typing',
  nap_left_1: 'idle_left_1',
  nap_left_2: 'idle_left_2',
  nap_right_1: 'idle_right_1',
  nap_right_2: 'idle_right_2',
  heart: 'blowkiss',
};

const listImages = async (folder: string): Promise<readonly string[]> =>
  (await readdir(join(artFolder, folder, 'images')))
    .filter((file) => file.endsWith('.png'))
    .map((file) => basename(file, '.png'));

const packBundle = async (
  name: string,
  description: JsonObject,
  imagePaths: ReadonlyMap<string, string>,
): Promise<void> => {
  const pictures = await Promise.all(
    Array.from(
      imagePaths,
      async ([frameName, path]) => [frameName, readPng(await readFile(join(artFolder, path)))] as const,
    ),
  );
  const { frames, picture } = stackPictures(new Map(pictures));
  const bundle = await encodeBundle({ name, picture, description: { ...description, spritesheet: { frames } } });
  await writeFile(join(outputFolder, `${name}.volt`), bundle);
};

const placeAtOrigin = (names: Iterable<string>): JsonObject =>
  Object.fromEntries(Array.from(names, (name) => [name, { x: 0, y: 0 }]));

const omitExtras = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(omitExtras);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, entry]) => (key === 'extraData' ? [] : [[key, omitExtras(entry)]])),
  );
};

const { assets, roomVisualization } = await loadJson(join(artFolder, 'room', 'room.asset.json'));
const { landscapeData: landscapeRules, ...planeRules } = readObject(roomVisualization);
const placements = Object.entries(readObject(assets));
const roomImages = await listImages('room');
const badgeParts = (await listImages('group_badge')).map((name) => name.replace('badgepart_', ''));

const roomPaths = roomImages
  .filter((name) => ROOM_IMAGE.test(name) && !name.includes('landscape'))
  .map((name) => [name, `room/images/${name}.png`] as const);
const landscapePaths = roomImages
  .filter((name) => LANDSCAPE_IMAGE.test(name))
  .map((name) => [name.replace('room_', 'landscape_'), `room/images/${name}.png`] as const);

await mkdir(outputFolder, { recursive: true });
await Promise.all([
  packBundle(
    'room',
    {
      assets: {
        ...Object.fromEntries(placements.filter(([name]) => !name.includes('landscape'))),
        tile_cursor: TILE_CURSOR_ORIGIN,
      },
      roomVisualization: planeRules,
    },
    new Map([...roomPaths, ['room_tile_cursor', 'tile_cursor/images/tile_cursor_64_a_0_0.png']]),
  ),
  packBundle(
    'landscape',
    {
      assets: Object.fromEntries(placements.filter(([name]) => name.includes('landscape_64'))),
      landscapeData: omitExtras(landscapeRules),
    },
    new Map(landscapePaths),
  ),
  packBundle(
    'marks',
    { assets: placeAtOrigin(Object.keys(MARK_IMAGES)) },
    new Map(
      Object.entries(MARK_IMAGES).map(([name, image]) => [
        `marks_${name}`,
        `avatar_additions/images/avatar_addition_user_${image}.png`,
      ]),
    ),
  ),
  packBundle(
    'group-badge',
    { assets: placeAtOrigin(badgeParts) },
    new Map(badgeParts.map((name) => [`group-badge_${name}`, `group_badge/images/badgepart_${name}.png`])),
  ),
]);
console.log(`Packed ${roomPaths.length + 1} room pictures and ${badgeParts.length} group badge parts`);
