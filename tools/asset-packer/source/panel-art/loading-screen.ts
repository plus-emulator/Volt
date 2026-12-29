import type { PanelArt } from './panel-art.ts';

const LOADER_BUNDLE = 'habbo-air.hab';
const SMALL_PHOTOS = [1, 2, 14, 16, 17, 18, 20, 27];

export const LOADING_SCREEN_ART: readonly PanelArt[] = [
  {
    fileName: 'loading-screen.css',
    bundle: LOADER_BUNDLE,
    icons: [
      { name: 'loading-frame', sheet: 'splash_bg_png' },
      { name: 'loading-tape', sheet: 'splash_top_png' },
    ],
  },
  ...SMALL_PHOTOS.map((photo, index) => ({
    fileName: `loading-photo-${index + 1}.css`,
    bundle: LOADER_BUNDLE,
    icons: [{ name: 'loading-photo', sheet: `userphoto_${photo}_png` }],
  })),
];
