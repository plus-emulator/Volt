import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { shareModules } from './share-modules.ts';
import { startEarly } from './start-early.ts';

export default defineConfig({
  plugins: [solid(), shareModules(), startEarly()],
  build: { assetsDir: 'client', manifest: true, target: 'baseline-widely-available' },
  server: {
    proxy: {
      '/assets': 'http://127.0.0.1:8099',
      '/camera': 'http://127.0.0.1:8099',
      '/socket': { target: process.env['HOTEL_SOCKET'] ?? 'ws://127.0.0.1:2096', ws: true },
    },
  },
});
