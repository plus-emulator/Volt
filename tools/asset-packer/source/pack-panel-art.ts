import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import * as PANEL_ART from './panel-art/index.ts';
import { FRAME_ART } from './panel-art/frames.ts';
import { LOADING_SCREEN_ART } from './panel-art/loading-screen.ts';
import { WIRED_BOX_ART } from './panel-art/wired-box.ts';
import { COIN_CHEST_ART } from './panel-art/wired-chests.ts';

const [bundleFolder, outputFolder] = process.argv.slice(2);
if (!bundleFolder || !outputFolder) throw new Error('Usage: pack-panel-art <folder with bundles> <output folder>');

await mkdir(outputFolder, { recursive: true });
await Promise.all(
  [...Object.values(PANEL_ART), ...FRAME_ART, ...LOADING_SCREEN_ART, ...COIN_CHEST_ART, ...WIRED_BOX_ART].map(
    async ({ bundle, fileName, icons, parts = [], scope }) =>
      writeArt(join(outputFolder, fileName), await cutArt(join(bundleFolder, bundle), { parts, icons }), scope),
  ),
);
console.log(
  `Packed the art of ${Object.keys(PANEL_ART).length} kinds of panels, ${FRAME_ART.length} frames and the loading screen`,
);
