import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import { openImages } from './open-images.ts';
import { SKIN_ICONS, SKIN_PARTS } from './skin-parts.ts';
import { writeWoff } from './write-woff.ts';

const PIXEL_FONTS = [
  { sheet: 'volter', fileName: 'volter.woff', weight: 'normal' },
  { sheet: 'volterb', fileName: 'volter-bold.woff', weight: 'bold' },
];
const CARD_FONT_RULE =
  '@layer theme{@media not (pointer:coarse){:root{--font-card:.5625rem/.75rem volter,var(--font-interface)}}}';

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-skin <window manager bundle> <output folder>');

const art = await cutArt(bundlePath, { parts: SKIN_PARTS, icons: SKIN_ICONS });
await mkdir(outputFolder, { recursive: true });
const stylesheetPath = join(outputFolder, 'skin.css');
await writeArt(stylesheetPath, [...art, '--color-title-bar:#0000']);
const findFont = await openImages(bundlePath);
await Promise.all(
  PIXEL_FONTS.map(({ fileName, sheet }) => writeFile(join(outputFolder, fileName), writeWoff(findFont(sheet)))),
);
const fontRules = PIXEL_FONTS.map(
  ({ fileName, weight }) => `@font-face{font-family:volter;font-weight:${weight};src:url(${fileName})}`,
);
await appendFile(stylesheetPath, [CARD_FONT_RULE, ...fontRules].join(''));
console.log(`Packed ${SKIN_PARTS.length} stretched parts and ${SKIN_ICONS.length} icons`);
