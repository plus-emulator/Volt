import type { PanelArt } from './panel-art.ts';

const PLAIN_SHEET = 'habbo_blue_skin_png';

export const PLAIN_SCROLLBAR_ART: PanelArt = {
  fileName: 'plain-scrollbar.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'plain-scroll-up', sheet: PLAIN_SHEET, region: [192, 0, 53, 16] },
    { name: 'plain-scroll-down', sheet: PLAIN_SHEET, region: [192, 16, 53, 16] },
  ],
};
