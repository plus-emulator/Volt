import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PluginManifest } from '@volt/plugin-api/description';
import { bundleFolder } from './bundle-folder.ts';
import { type PluginFolder, readPluginFolders } from './plugin-folder.ts';

const [targetFolder = 'dist/plugins'] = process.argv.slice(2);

const buildPlugin = async ({ contract, description, path }: PluginFolder): Promise<void> => {
  const outputFolder = join(targetFolder, description.id);
  const { entry, styles } = await bundleFolder({ path, input: 'source/plugin.tsx', outputFolder });
  const manifest: PluginManifest = {
    ...description,
    base: undefined,
    install: undefined,
    messages: contract?.messages,
    entry,
    styles,
  };
  writeFileSync(join(outputFolder, 'plugin.json'), JSON.stringify(manifest));
};

await Promise.all(readPluginFolders().map(buildPlugin));
