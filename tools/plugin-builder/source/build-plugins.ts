import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import solid from '@solidjs/vite-plugin';
import type { PluginManifest } from '@volt/plugin-api/description';
import { build, type Rolldown } from 'vite';
import { type PluginFolder, readPluginFolders } from './plugin-folder.ts';
import { findUnsharedImports, SHARED_MODULE_NAMES } from './shared-imports.ts';

const [targetFolder = 'dist/plugins'] = process.argv.slice(2);

const bundlePlugin = async (path: string, outputFolder: string): Promise<Rolldown.RolldownOutput> => {
  const output = await build({
    root: path,
    base: './',
    configFile: false,
    logLevel: 'warn',
    plugins: [solid()],
    build: {
      target: ['chrome125', 'firefox131', 'safari18.4', 'ios18.4'],
      outDir: resolve(outputFolder),
      emptyOutDir: true,
      modulePreload: false,
      rolldownOptions: {
        input: 'source/plugin.tsx',
        external: SHARED_MODULE_NAMES,
        preserveEntrySignatures: 'strict',
      },
    },
  });
  if (!('output' in output)) throw new Error(`${path} gave no single bundle`);
  return output;
};

const buildPlugin = async ({ contract, description, path }: PluginFolder): Promise<void> => {
  const outputFolder = join(targetFolder, description.id);
  const { output } = await bundlePlugin(path, outputFolder);
  const chunks = output.filter((file) => file.type === 'chunk');
  const unsharedImports = chunks.flatMap(({ code }) => findUnsharedImports(code));
  if (unsharedImports.length > 0) throw new Error(`${path} uses ${unsharedImports.join(', ')}, which is not shared`);
  const entry = chunks.find(({ isEntry }) => isEntry)?.fileName;
  if (entry === undefined) throw new Error(`${path} gave no entry file`);
  const manifest: PluginManifest = {
    ...description,
    messages: contract?.messages,
    entry,
    styles: output.map(({ fileName }) => fileName).filter((fileName) => fileName.endsWith('.css')),
  };
  writeFileSync(join(outputFolder, 'plugin.json'), JSON.stringify(manifest));
};

await Promise.all(readPluginFolders().map(buildPlugin));
