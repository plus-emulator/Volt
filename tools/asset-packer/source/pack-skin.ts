import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import { openImages } from './open-images.ts';
import { packPixelFont } from './pack-pixel-font.ts';
import { SKIN_ICONS, SKIN_PARTS } from './skin-parts.ts';

const PIXEL_FONTS = [
  { sheet: 'volter', family: 'volter', weight: 'normal', softness: 0 },
  { sheet: 'volterb', family: 'volter', weight: 'bold', softness: 0 },
  { sheet: 'volter', family: 'volter-soft', weight: 'normal', softness: 0.13 },
  { sheet: 'volterb', family: 'volter-soft', weight: 'bold', softness: 0.145 },
];
const CARD_FONT = '.5625rem/.75rem';
const CARD_FONT_RULE = `@layer theme{@media not (pointer:coarse){:root{--font-card:${CARD_FONT} volter,var(--font-interface);--font-card-on-dark:${CARD_FONT} volter-soft,var(--font-interface)}}}`;

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-skin <window manager bundle> <output folder>');

const art = await cutArt(bundlePath, { parts: SKIN_PARTS, icons: SKIN_ICONS });
await mkdir(outputFolder, { recursive: true });
const stylesheetPath = join(outputFolder, 'skin.css');
await writeArt(stylesheetPath, [...art, '--color-title-bar:#0000']);
const findFont = await openImages(bundlePath);
const fontRules = await Promise.all(
  PIXEL_FONTS.map(async ({ family, sheet, softness, weight }) => {
    const fileName = `${family}-${weight}.woff`;
    const source = { font: findFont(sheet), drawnGlyphs: findFont(`${sheet}_air51`) };
    await writeFile(join(outputFolder, fileName), packPixelFont(source, softness));
    return `@font-face{font-family:${family};font-weight:${weight};src:url(${fileName})}`;
  }),
);
await appendFile(stylesheetPath, [CARD_FONT_RULE, ...fontRules].join(''));
console.log(`Packed ${SKIN_PARTS.length} stretched parts and ${SKIN_ICONS.length} icons`);
