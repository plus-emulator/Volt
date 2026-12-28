import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [solid()],
  build: { manifest: true, target: 'baseline-widely-available' },
  server: {
    proxy: {
      '/assets': 'http://127.0.0.1:8099',
      '/socket': { target: 'ws://127.0.0.1:2096', ws: true },
    },
  },
});
