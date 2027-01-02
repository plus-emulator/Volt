import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: { input: 'camera.html' },
    target: 'baseline-widely-available',
  },
});
