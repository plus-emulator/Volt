import type { Plugin } from 'vite';

const SHARED_MODULES: ReadonlyMap<string, string> = new Map([
  ['solid-js', 'source/shared-modules/solid.ts'],
  ['@solidjs/web', 'source/shared-modules/solid-web.ts'],
  ['@volt/plugin-api', 'source/shared-modules/plugin-api.ts'],
]);

export const shareModules = (): Plugin => ({
  name: 'share-modules',
  config: () => ({
    build: {
      rolldownOptions: {
        input: ['index.html', ...SHARED_MODULES.values()],
        preserveEntrySignatures: 'exports-only',
      },
    },
  }),
  transformIndexHtml: {
    order: 'post',
    handler: (_page, { bundle }) => {
      const builtFiles = new Map(
        Object.values(bundle ?? {}).flatMap((output) =>
          output.type === 'chunk' && output.facadeModuleId ? [[output.facadeModuleId, output.fileName]] : [],
        ),
      );
      const locate = (path: string): string => {
        const builtFile = builtFiles.entries().find(([moduleId]) => moduleId.endsWith(path))?.[1];
        return builtFile ? `./${builtFile}` : `/${path}`;
      };
      const imports = Object.fromEntries(SHARED_MODULES.entries().map(([name, path]) => [name, locate(path)]));
      return [
        {
          tag: 'script',
          attrs: { type: 'importmap' },
          children: JSON.stringify({ imports }),
          injectTo: 'head-prepend',
        },
      ];
    },
  },
});
