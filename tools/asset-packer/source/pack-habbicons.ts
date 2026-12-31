import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { encodeBundle } from './encode-bundle.ts';
import { readHabbicons, readSetIcons, type SourceHabbicon } from './read-habbicons.ts';
import { type JsonObject, loadJson } from './read-json.ts';
import { stackPictures } from './stack-pictures.ts';

const [habbiconFolder, textsPath, outputFolder] = process.argv.slice(2);
if (!habbiconFolder || !textsPath || !outputFolder) {
  throw new Error('Usage: pack-habbicons <habbicon folder> <hotel texts> <output folder>');
}

const describeCode = (code: string): string => {
  const words = code.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const listTitles = (habbicons: readonly SourceHabbicon[], texts: JsonObject): readonly string[] => {
  const setTitles = Object.entries(texts).flatMap(([key, title]) => {
    const [, code = '', kind] = /^habbicon_collection_(.+)_(name|description)$/.exec(key) ?? [];
    return kind ? [`${kind === 'name' ? code : `about ${code}`}\t${String(title)}`] : [];
  });
  const habbiconTitles = habbicons.map(({ code, id }) => {
    const title = texts[`habbicon_${code}_name`];
    return `${id}\t${typeof title === 'string' ? title : describeCode(code)}`;
  });
  return [...setTitles, ...habbiconTitles];
};

const texts = await loadJson(textsPath);
const habbicons = await readHabbicons(habbiconFolder);
const pictures = new Map([
  ...habbicons.flatMap((habbicon) => [...habbicon.pictures]),
  ...(await readSetIcons(habbiconFolder)),
]);
const { frames, picture } = stackPictures(pictures);
const placements = [...pictures].map(([name, { height, width }]) => [name, { x: width / 2, y: height }]);
const bundle = await encodeBundle({
  name: 'habbicons',
  picture,
  description: {
    spritesheet: { frames },
    assets: Object.fromEntries(placements),
    habbicons: Object.fromEntries(habbicons.map(({ id, isFacingLeft, steps }) => [id, { isFacingLeft, steps }])),
  },
});

await mkdir(outputFolder, { recursive: true });
await Promise.all([
  writeFile(join(outputFolder, 'habbicons.volt'), bundle),
  writeFile(join(outputFolder, 'habbicon-titles.txt'), listTitles(habbicons, texts).join('\n')),
]);
console.log(`Packed ${habbicons.length} habbicons`);
