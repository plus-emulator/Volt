import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WHOLE_PICTURE = Number.POSITIVE_INFINITY;
const ACCEPT_GREEN: SkinTint = { color: [0x00, 0xbb, 0x00], rows: WHOLE_PICTURE };
const REFUSE_RED: SkinTint = { color: [0xff, 0x00, 0x00], rows: WHOLE_PICTURE };

export const DOORBELL_ART: PanelArt = {
  fileName: 'doorbell.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'visitor-accept', sheet: 'habbo_icons_png', region: [65, 0, 16, 13], tint: ACCEPT_GREEN },
    { name: 'visitor-refuse', sheet: 'habbo_icons_png', region: [82, 0, 13, 13], tint: REFUSE_RED },
  ],
};
