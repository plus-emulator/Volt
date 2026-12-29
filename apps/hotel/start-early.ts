import type { HtmlTagDescriptor, Plugin } from 'vite';

const EARLY_MODULE = 'source/connection.ts';
const SETTINGS_FILE = 'hotel-settings.json';

const SETTINGS_PRELOAD: HtmlTagDescriptor = {
  tag: 'link',
  attrs: { rel: 'preload', href: SETTINGS_FILE, as: 'fetch', crossorigin: true },
  injectTo: 'head-prepend',
};

export const startEarly = (): Plugin => ({
  name: 'start-early',
  config: () => ({ build: { rolldownOptions: { input: [EARLY_MODULE] } } }),
  transformIndexHtml: {
    order: 'post',
    handler: (_page, { bundle }) => {
      const chunk = Object.values(bundle ?? {}).find(
        (output) => output.type === 'chunk' && output.moduleIds.some((id) => id.endsWith(`/${EARLY_MODULE}`)),
      );
      if (!chunk) return [SETTINGS_PRELOAD];
      const src = `./${chunk.fileName}`;
      return [
        { tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: src }, injectTo: 'head-prepend' },
        SETTINGS_PRELOAD,
        { tag: 'script', attrs: { type: 'module', async: true, crossorigin: true, src }, injectTo: 'body' },
      ];
    },
  },
});
