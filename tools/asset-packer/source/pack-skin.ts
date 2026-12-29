import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import { SKIN_ICONS, SKIN_PARTS } from './skin-parts.ts';

const [bundlePath, outputFolder] = process.argv.slice(2);
if (!bundlePath || !outputFolder) throw new Error('Usage: pack-skin <window manager bundle> <output folder>');

const art = await cutArt(bundlePath, { parts: SKIN_PARTS, icons: SKIN_ICONS });
await mkdir(outputFolder, { recursive: true });
await writeArt(join(outputFolder, 'skin.css'), [...art, '--color-title-bar:#0000']);
console.log(`Packed ${SKIN_PARTS.length} stretched parts and ${SKIN_ICONS.length} icons`);
