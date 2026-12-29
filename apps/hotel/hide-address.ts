import type { Plugin } from 'vite';

export const hideAddress = (): Plugin => ({
  name: 'hide-address',
  transformIndexHtml: {
    order: 'post',
    handler: () => [{ tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin' }, injectTo: 'head-prepend' }],
  },
});
