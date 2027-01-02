import { resolve } from 'node:path';
import solid from '@solidjs/vite-plugin';
import { build } from 'vite';
import { findUnsharedImports, SHARED_MODULE_NAMES } from './shared-imports.ts';

interface BundledFolder {
  readonly path: string;
  readonly input: string;
  readonly outputFolder: string;
}

export interface BundledFiles {
  readonly entry: string;
  readonly styles: readonly string[];
}

export const bundleFolder = async ({ input, outputFolder, path }: BundledFolder): Promise<BundledFiles> => {
  const built = await build({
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
        input,
        external: SHARED_MODULE_NAMES,
        preserveEntrySignatures: 'strict',
      },
    },
  });
  if (!('output' in built)) throw new Error(`${path} gave no single bundle`);
  const { output } = built;
  const chunks = output.filter((file) => file.type === 'chunk');
  const unsharedImports = chunks.flatMap(({ code }) => findUnsharedImports(code));
  if (unsharedImports.length > 0) throw new Error(`${path} uses ${unsharedImports.join(', ')}, which is not shared`);
  const entry = chunks.find(({ isEntry }) => isEntry)?.fileName;
  if (entry === undefined) throw new Error(`${path} gave no entry file`);
  return { entry, styles: output.map(({ fileName }) => fileName).filter((fileName) => fileName.endsWith('.css')) };
};
