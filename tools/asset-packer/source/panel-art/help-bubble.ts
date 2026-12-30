import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';

export const HELP_BUBBLE_ART: PanelArt = {
  fileName: 'help-bubble.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [{ name: 'help-bubble', sheet: BUBBLE_SHEET, region: [300, 15, 34, 34], slices: [7, 7, 8] }],
  icons: [
    { name: 'help-pointer', sheet: BUBBLE_SHEET, region: [338, 24, 11, 18] },
    { name: 'help-mark', sheet: 'icons_info_grey' },
  ],
};
