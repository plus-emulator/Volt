import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: folders } = parseArgs({
  options: {
    assets: { type: 'string' },
    gamedata: { type: 'string' },
    configuration: { type: 'string' },
    renderer: { type: 'string' },
    habbicons: { type: 'string' },
    official: { type: 'string' },
    images: { type: 'string' },
  },
});
const { assets, configuration, gamedata, habbicons, images, official, renderer } = folders;
if (!assets || !gamedata || !configuration || !renderer) {
  throw new Error(
    'Usage: pack-hotel --assets --gamedata --configuration --renderer [--habbicons] [--official] [--images]',
  );
}

const packed = join(assets, 'packed');
const hotelTexts = join(gamedata, 'ExternalTexts.json');
const failedScripts: string[] = [];

const run = (script: string, ...paths: readonly string[]): void => {
  const { status } = spawnSync(process.execPath, [join(import.meta.dirname, `${script}.ts`), ...paths], {
    stdio: 'inherit',
  });
  if (status !== 0) failedScripts.push(script);
};

run('convert-assets', assets);
const officialTexts = official ? [join(official, 'habbo-localization-com.hab')].filter(existsSync) : [];
run('pack-assets', gamedata, join(configuration, 'pets.json'), packed, ...officialTexts);
run('pack-room-art', join(renderer, 'packages/assets/src/assets'), packed);
run('pack-photo-effects', join(configuration, 'ui-config.json'), hotelTexts, packed);
if (habbicons) run('pack-habbicons', habbicons, hotelTexts, packed);
if (official) {
  run('pack-skin', join(official, 'habbo-window-manager-com.hab'), packed);
  run('pack-panel-art', official, packed);
  run('pack-floor-tiles', join(official, 'habbo-window-manager-com.hab'), packed);
  run('pack-bubbles', join(official, 'habbo-free-flow-chat-com.hab'), join(packed, 'bubbles'));
  run('pack-pictures', join(official, 'habbo-room-object-visualization-lib.hab'), join(packed, 'pictures'));
  run('pack-snowstorm', official, assets);
  if (images) run('pack-hotel-images', official, images);
}

if (failedScripts.length > 0) throw new Error(`These steps failed: ${failedScripts.join(', ')}`);
console.log('The hotel is packed');
