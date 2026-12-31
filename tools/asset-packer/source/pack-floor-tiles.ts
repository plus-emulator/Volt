import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openImages } from './open-images.ts';
import { readPng } from './read-png.ts';
import { stackPictures } from './stack-pictures.ts';
import { writePng } from './write-png.ts';

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-floor-tiles <window manager bundle> <output folder>');

const MAP_TILES = [
  'floor_editor_tile_base_png',
  'floor_editor_tile_entry_png',
  'floor_editor_tile_base_large_png',
  'floor_editor_tile_entry_large_png',
];
const PREVIEW_TILES = [...Array.from({ length: 16 }, (_tile, number) => number.toString(16)), 'entry'].map(
  (tile) => `tile_preview_${tile}_png`,
);

const findImage = await openImages(bundlePath);
const tiles = new Map([...MAP_TILES, ...PREVIEW_TILES].map((name) => [name, readPng(findImage(name))]));
const sheet = writePng(stackPictures(tiles).picture);
await mkdir(outputFolder, { recursive: true });
await writeFile(join(outputFolder, 'floor-tiles.png'), sheet);
console.log(`Packed ${tiles.size} tiles of the floor editor in ${sheet.length} bytes`);
