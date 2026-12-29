import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type BubbleStyle, readBubbleStyles } from './read-bubble-styles.ts';
import { readHabFiles } from './read-bundle.ts';
import { stripPng } from './strip-png.ts';
import { writeBubbleRules } from './write-bubble-rules.ts';

const PLAIN_STYLE_ID = 0;

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-bubbles <chat bundle> <output folder>');

const listImages = ({ base, emblem, icon, id, pointer }: BubbleStyle): readonly (readonly [string, Buffer])[] =>
  Object.entries({ base, pointer, symbol: icon ?? emblem }).flatMap(([part, image]) =>
    image ? [[`${id}-${part}.png`, stripPng(image.content)] as const] : [],
  );

const styles = readBubbleStyles(readHabFiles(await readFile(bundlePath)));
const drawnStyles = styles.filter(({ id }) => id !== PLAIN_STYLE_ID);
const choosableIds = styles.filter(({ isChoosable }) => isChoosable).map(({ id }) => id);

await mkdir(outputFolder, { recursive: true });
await Promise.all([
  writeFile(join(outputFolder, 'bubbles.css'), writeBubbleRules(drawnStyles)),
  writeFile(join(outputFolder, 'choosable.txt'), choosableIds.join('\n')),
  ...drawnStyles.flatMap(listImages).map(([name, content]) => writeFile(join(outputFolder, name), content)),
]);
console.log(`Packed ${drawnStyles.length} bubble styles`);
