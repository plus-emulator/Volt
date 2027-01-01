import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const CARD_GRAY: SkinTint = { color: [0x68, 0x66, 0x61], rows: Number.POSITIVE_INFINITY };

export const GIFT_CARD_ART: PanelArt = {
  fileName: 'gift-card.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'gift-card', sheet: 'skin_ubuntu_bg_9', region: [0, 0, 13, 14], slices: [7, 6, 6, 6], tint: CARD_GRAY },
  ],
  icons: [{ name: 'gift-card-club', sheet: 'habbo_icons_png', region: [17, 16, 16, 16] }],
};
