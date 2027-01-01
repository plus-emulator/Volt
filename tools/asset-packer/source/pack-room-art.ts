import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { checkFileName } from './check-file-name.ts';
import { encodeBundle } from './encode-bundle.ts';
import { nameFrame } from './name-frame.ts';
import { type JsonObject, loadJson, readObject } from './read-json.ts';
import { readPng } from './read-png.ts';
import { splitLandscapes } from './split-landscapes.ts';
import { stackPictures } from './stack-pictures.ts';

const [artFolder, outputFolder] = process.argv.slice(2);
if (!artFolder || !outputFolder) throw new Error('Usage: pack-room-art <renderer art folder> <output folder>');

const ROOM_IMAGE = /^room_(?:(?:floor|wall)_texture_64|door_64|.*_64$)/;
const TILE_CURSOR_ORIGIN = { x: 32, y: 19 };
const MARK_IMAGES = {
  typing: 'typing',
  nap_left_1: 'idle_left_1',
  nap_left_2: 'idle_left_2',
  nap_right_1: 'idle_right_1',
  nap_right_2: 'idle_right_2',
  heart: 'blowkiss',
};

const RARE_MARK_IMAGES = {
  experience: 'pet_experience_bubble',
  ignored: 'user_muted',
  number_1: 'number_1',
  number_2: 'number_2',
  number_3: 'number_3',
  number_4: 'number_4',
  number_5: 'number_5',
};
const SEAT_RING_ORIGIN = { x: 10, y: 9 };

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

const packLandscape = async (id: string, description: JsonObject): Promise<void> => {
  const assets = readObject(description['assets']);
  const imageNames = new Set(Object.entries(assets).map(([name, asset]) => nameFrame(name, asset)));
  const imagePaths = Array.from(
    imageNames,
    (name) => [`landscapes/${id}_${name}`, `room/images/${checkFileName(`room_${name}.png`)}`] as const,
  );
  await packBundle(`landscapes/${id}`, description, new Map(imagePaths));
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
const landscapes = splitLandscapes(
  readObject(omitExtras(landscapeRules)),
  Object.fromEntries(placements.filter(([name]) => name.includes('landscape_64'))),
);

await mkdir(join(outputFolder, 'landscapes'), { recursive: true });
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
  ...landscapes.entries().map(([id, description]) => packLandscape(id, description)),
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
    'rare-marks',
    { assets: { ...placeAtOrigin(Object.keys(RARE_MARK_IMAGES)), seat_ring: SEAT_RING_ORIGIN } },
    new Map([
      ...Object.entries(RARE_MARK_IMAGES).map(
        ([name, image]) => [`rare-marks_${name}`, `avatar_additions/images/avatar_addition_${image}.png`] as const,
      ),
      ['rare-marks_seat_ring', 'tile_cursor/images/tile_cursor_64_b_0_0.png'],
    ]),
  ),
  packBundle(
    'group-badge',
    { assets: placeAtOrigin(badgeParts) },
    new Map(badgeParts.map((name) => [`group-badge_${name}`, `group_badge/images/badgepart_${name}.png`])),
  ),
]);
console.log(`Packed ${roomPaths.length + 1} room pictures and ${badgeParts.length} group badge parts`);
