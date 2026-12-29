import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readHabFiles } from './read-bundle.ts';
import { stripPng } from './strip-png.ts';

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-pictures <room object bundle> <output folder>');

const PICTURE_IMAGE =
  /^variablefx_(icon_(?!metadata).+|masked_heart_fill_(?:bar|background)|stacked_health_points_background|number_.+)$/;

const images = readHabFiles(await readFile(bundlePath)).flatMap(({ content, name }) => {
  const imageName = PICTURE_IMAGE.exec(name)?.[1];
  return imageName ? [{ imageName, content }] : [];
});
await mkdir(outputFolder, { recursive: true });
await Promise.all(
  images.map(({ content, imageName }) => writeFile(join(outputFolder, `${imageName}.png`), stripPng(content))),
);
console.log(`Packed ${images.length} images of variable pictures`);
