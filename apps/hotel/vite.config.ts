import { execFileSync } from 'node:child_process';
import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { hideAddress } from './hide-address.ts';
import { orderLayers } from './order-layers.ts';
import { shareModules } from './share-modules.ts';
import { startEarly } from './start-early.ts';

const readBuild = (): string => {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
};

export default defineConfig({
  base: './',
  define: { 'import.meta.env.VITE_BUILD': JSON.stringify(readBuild()) },
  plugins: [solid(), shareModules(), startEarly(), hideAddress(), orderLayers()],
  build: {
    assetsDir: 'client',
    license: { fileName: 'licenses.json' },
    manifest: true,
    target: ['chrome125', 'firefox131', 'safari18.4', 'ios18.4'],
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'connection', test: /source[\\/]connection\.ts$/, priority: 3 },
            { name: 'index', test: /^(?!.*[\\/]plugin-api[\\/.]).*\.tsx?$/, tags: ['$initial'], priority: 2 },
            { name: 'window-foundation', test: /window-foundation\.css$/, priority: 2 },
            { name: 'window-parts', test: /packages[\\/]interface[\\/]/, minShareCount: 8, priority: 1 },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      '/assets': 'http://127.0.0.1:8099',
      '/camera': 'http://127.0.0.1:8099',
      '/socket': { target: process.env['HOTEL_SOCKET'] ?? 'ws://127.0.0.1:2096', ws: true },
    },
  },
});
