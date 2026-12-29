import type { Plugin } from 'vite';

const EARLY_MODULE = 'source/connection.ts';
const SETTINGS_FILE = 'hotel-settings.json';

export const startEarly = (): Plugin => ({
  name: 'start-early',
  config: () => ({ build: { rolldownOptions: { input: [EARLY_MODULE] } } }),
  transformIndexHtml: {
    order: 'post',
    handler: (_page, { bundle }) => {
      const chunk = Object.values(bundle ?? {}).find(
        (output) => output.type === 'chunk' && output.moduleIds.some((id) => id.endsWith(`/${EARLY_MODULE}`)),
      );
      const src = `./${chunk?.fileName ?? EARLY_MODULE}`;
      return [
        { tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: src }, injectTo: 'head-prepend' },
        {
          tag: 'link',
          attrs: { rel: 'preload', href: SETTINGS_FILE, as: 'fetch', crossorigin: true },
          injectTo: 'head-prepend',
        },
        { tag: 'script', attrs: { type: 'module', async: true, crossorigin: true, src }, injectTo: 'body' },
      ];
    },
  },
});
