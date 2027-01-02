import { listButtonParts, omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';

export const TIPS_ART: PanelArt = {
  fileName: 'tips.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'tip', sheet: BUBBLE_SHEET, region: [300, 15, 34, 34], slices: [7, 7, 8] },
    ...omitOffState(listButtonParts('tip-button', 75, { color: [0x33, 0xcc, 0x33] })),
  ],
  icons: [
    { name: 'tip-pointer-down', sheet: BUBBLE_SHEET, region: [342, 44, 16, 11] },
    { name: 'tip-pointer-up', sheet: BUBBLE_SHEET, region: [342, 12, 16, 10] },
    { name: 'signpost', sheet: 'common_green_arrow_vertical' },
  ],
};
