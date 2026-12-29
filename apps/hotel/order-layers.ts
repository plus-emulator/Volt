import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const LAYER_ORDER = readFileSync(new URL(import.meta.resolve('@volt/interface/design-tokens.css')), 'utf8').match(
  /^@layer [\w\s,-]+;/,
)?.[0];

export const orderLayers = (): Plugin => ({
  name: 'order-layers',
  apply: 'build',
  enforce: 'pre',
  transform: (code, id) => {
    if (!id.endsWith('.css')) return undefined;
    if (!LAYER_ORDER) throw new Error('design-tokens.css must start with the order of its layers');
    return `${LAYER_ORDER}\n${code}`;
  },
});
