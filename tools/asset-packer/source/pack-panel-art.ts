import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { cutArt, writeArt } from './cut-art.ts';
import { MissingFileError } from './open-images.ts';
import * as PANEL_ART from './panel-art/index.ts';
import { FRAME_ART } from './panel-art/frames.ts';
import { LOADING_SCREEN_ART } from './panel-art/loading-screen.ts';
import type { PanelArt } from './panel-art/panel-art.ts';
import { WIRED_BOX_ART } from './panel-art/wired-box.ts';
import { COIN_CHEST_ART } from './panel-art/wired-chests.ts';

const [bundleFolder, outputFolder] = process.argv.slice(2);
if (!bundleFolder || !outputFolder) throw new Error('Usage: pack-panel-art <folder with bundles> <output folder>');

const ART = [...Object.values(PANEL_ART), ...FRAME_ART, ...LOADING_SCREEN_ART, ...COIN_CHEST_ART, ...WIRED_BOX_ART];
const leftOut: string[] = [];

const cutSheet = async ({ bundle, fileName, icons, parts = [], scope }: PanelArt) => {
  try {
    const declarations = await cutArt(join(bundleFolder, bundle), { parts, icons });
    return [{ declarations, path: join(outputFolder, fileName), scope }];
  } catch (cause) {
    if (!(cause instanceof MissingFileError)) throw new Error(`${fileName} cannot be packed`, { cause });
    leftOut.push(`${fileName}: ${cause.message}`);
    return [];
  }
};

const sheets = (await Promise.all(ART.map(cutSheet))).flat();
if (sheets.length === 0) throw new Error(`${bundleFolder} has no art for panels:\n${leftOut.join('\n')}`);
await mkdir(outputFolder, { recursive: true });
await Promise.all(sheets.map(({ declarations, path, scope }) => writeArt(path, declarations, scope)));
console.log(`Packed ${sheets.length} of ${ART.length} stylesheets for panels`);
if (leftOut.length > 0) {
  console.warn('These were left out, so the client draws its plain look for them:');
  for (const reason of leftOut.toSorted()) console.warn(`  ${reason}`);
}
