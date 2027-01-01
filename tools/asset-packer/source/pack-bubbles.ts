import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkFileName } from './check-file-name.ts';
import { type BubbleStyle, readBubbleStyles } from './read-bubble-styles.ts';
import { type BundleFile, readHabFiles } from './read-bundle.ts';
import { stripPng } from './strip-png.ts';
import { writeBubbleRules } from './write-bubble-rules.ts';

const AUDIENCE_PICTURE = 'speech_visibility_indicator';
const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-bubbles <chat bundle> <output folder>');

const listImages = ({
  base,
  emblem,
  icon,
  id,
  pointer,
  preview,
  tallEmblem,
  tint,
}: BubbleStyle): readonly (readonly [string, Buffer])[] =>
  Object.entries({ base, pointer, preview, symbol: icon ?? emblem, tall: tallEmblem, tint }).flatMap(([part, image]) =>
    image ? [[`${id}-${part}.png`, stripPng(image.content)] as const] : [],
  );

const listAudienceImages = (bundleFiles: readonly BundleFile[]): readonly (readonly [string, Buffer])[] =>
  bundleFiles
    .filter(({ name }) => name.startsWith(AUDIENCE_PICTURE))
    .map(({ content, name }) => [
      checkFileName(`${name.replace(AUDIENCE_PICTURE, 'audience')}.png`),
      stripPng(content),
    ]);

const files = readHabFiles(await readFile(bundlePath));
const styles = readBubbleStyles(files);
const audienceImages = listAudienceImages(files);
const choosableIds = styles.filter(({ isChoosable }) => isChoosable).map(({ id }) => id);

await mkdir(outputFolder, { recursive: true });
await Promise.all([
  writeFile(join(outputFolder, 'bubbles.css'), writeBubbleRules(styles)),
  writeFile(join(outputFolder, 'choosable.txt'), choosableIds.join('\n')),
  ...[...styles.flatMap(listImages), ...audienceImages].map(([name, content]) =>
    writeFile(join(outputFolder, name), content),
  ),
]);
console.log(`Packed ${styles.length} bubble styles`);
