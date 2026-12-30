import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';
const ICON_SHEET = 'habbo_icons_png';
const BUBBLE_BROWN: SkinTint = { color: [0x6e, 0x6b, 0x67], rows: Number.POSITIVE_INFINITY };

export const AVATAR_MENU_ART: PanelArt = {
  fileName: 'avatar-menu.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    {
      name: 'avatar-menu',
      sheet: BUBBLE_SHEET,
      region: [10, 190, 25, 22],
      slices: [5, 5, 6, 5],
      tint: BUBBLE_BROWN,
    },
  ],
  icons: [
    { name: 'avatar-menu-pointer', sheet: BUBBLE_SHEET, region: [10, 230, 13, 9], tint: BUBBLE_BROWN },
    { name: 'avatar-menu-fold', sheet: ICON_SHEET, region: [54, 6, 10, 5] },
    { name: 'avatar-menu-club', sheet: ICON_SHEET, region: [0, 16, 15, 15] },
  ],
};
