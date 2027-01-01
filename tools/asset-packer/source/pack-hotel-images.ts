import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cutPng } from './cut-art.ts';
import { openImages } from './open-images.ts';
import { readHabFiles } from './read-bundle.ts';
import type { Region } from './skin-parts.ts';
import { stripPng } from './strip-png.ts';

const [bundleFolder, imageFolder] = process.argv.slice(2);
if (!bundleFolder || !imageFolder) {
  throw new Error('Usage: pack-hotel-images <folder with bundles> <folder with hotel images>');
}

const ICON_SHEET = 'habbo_icons_png';
const EFFECT_ICON = /^(fx_icon_\d+)_png$/;
const CURRENCY_ICONS: Readonly<Record<string, Region>> = {
  '-1': [258, 0, 14, 14],
  0: [272, 0, 14, 14],
  5: [316, 1, 11, 11],
  101: [328, 0, 14, 14],
  102: [57, 16, 21, 20],
  103: [57, 16, 21, 20],
  104: [574, 0, 12, 11],
  105: [426, 1, 8, 12],
};

const findSheet = await openImages(join(bundleFolder, 'habbo-window-manager-com.hab'));
const inventoryFiles = readHabFiles(await readFile(join(bundleFolder, 'habbo-inventory-com.hab')));
const images = [
  ...Object.entries(CURRENCY_ICONS).map(([pointsType, region]) => ({
    path: join(imageFolder, 'wallet', `${pointsType}.png`),
    content: cutPng(findSheet(ICON_SHEET), region),
  })),
  ...inventoryFiles.flatMap(({ content, name }) => {
    const iconName = EFFECT_ICON.exec(name)?.[1];
    return iconName ? [{ path: join(imageFolder, 'effects', `${iconName}.png`), content: stripPng(content) }] : [];
  }),
];
const missingImages = images.filter(({ path }) => !existsSync(path));
await Promise.all(['wallet', 'effects'].map((folder) => mkdir(join(imageFolder, folder), { recursive: true })));
await Promise.all(missingImages.map(({ content, path }) => writeFile(path, content)));
console.log(`Added ${missingImages.length} of ${images.length} icons of currencies and effects`);
