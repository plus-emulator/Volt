import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import { PANEL_ART } from './panel-art.ts';

const [bundleFolder, outputFolder] = process.argv.slice(2);
if (!bundleFolder || !outputFolder) throw new Error('Usage: pack-panel-art <folder with bundles> <output folder>');

await mkdir(outputFolder, { recursive: true });
await Promise.all(
  PANEL_ART.map(async ({ bundle, fileName, icons }) =>
    writeArt(join(outputFolder, fileName), await cutArt(join(bundleFolder, bundle), { parts: [], icons })),
  ),
);
console.log(`Packed the art of ${PANEL_ART.length} kinds of panels`);
