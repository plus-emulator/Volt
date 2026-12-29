import { execFileSync } from 'node:child_process';
import solid from '@solidjs/vite-plugin';
import { defineConfig, type ProxyOptions } from 'vite';

const HOTEL_ART: ProxyOptions = {
  target: process.env['HOTEL_ART'] ?? 'http://127.0.0.1:8099',
  configure: (proxy) => {
    proxy.on('proxyRes', ({ headers }) => {
      headers['cache-control'] = 'max-age=600';
    });
  },
};
const proxy = { '/assets': HOTEL_ART };
const headers = {
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-embedder-policy': 'require-corp',
  'x-amp-review-widget': 'off',
};

const readCommit = (): string => {
  try {
    return execFileSync('git', ['describe', '--always', '--dirty'], { encoding: 'utf8' }).trim();
  } catch {
    return 'not in Git';
  }
};

process.env['VITE_BUILD_COMMIT'] = readCommit();

export default defineConfig({
  base: './',
  plugins: [solid()],
  build: { assetsDir: 'client', target: 'baseline-widely-available' },
  server: { headers, proxy },
  preview: { allowedHosts: true, headers, proxy },
});
