import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [solid()],
  build: { manifest: true, target: 'baseline-widely-available' },
});
