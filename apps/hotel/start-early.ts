import type { Plugin } from 'vite';

const EARLY_MODULE = 'source/connection.ts';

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
      return [{ tag: 'script', attrs: { type: 'module', crossorigin: true, src }, injectTo: 'head-prepend' }];
    },
  },
});
