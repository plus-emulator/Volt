import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { hideAddress } from './hide-address.ts';
import { shareModules } from './share-modules.ts';
import { startEarly } from './start-early.ts';

export default defineConfig({
  base: './',
  plugins: [solid(), shareModules(), startEarly(), hideAddress()],
  build: { assetsDir: 'client', manifest: true, target: ['chrome125', 'firefox131', 'safari18.4', 'ios18.4'] },
  server: {
    proxy: {
      '/assets': 'http://127.0.0.1:8099',
      '/camera': 'http://127.0.0.1:8099',
      '/socket': { target: process.env['HOTEL_SOCKET'] ?? 'ws://127.0.0.1:2096', ws: true },
    },
  },
});
