import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';
const PLAIN_SHEET = 'habbo_blue_skin_png';
const ICON_SHEET = 'habbo_icons_png';
const BUBBLE_BROWN: SkinTint = { color: [0x6e, 0x6b, 0x67], rows: Number.POSITIVE_INFINITY };
const BUBBLE_BLUE: SkinTint = { color: [0x49, 0x6b, 0x82], rows: Number.POSITIVE_INFINITY };
const WELL_GRAY: SkinTint = { color: [0x66, 0x66, 0x66], rows: Number.POSITIVE_INFINITY };

export const SELECTED_AVATAR_ART: PanelArt = {
  fileName: 'selected-avatar.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    {
      name: 'avatar-menu',
      sheet: BUBBLE_SHEET,
      region: [10, 190, 25, 22],
      slices: [5, 5, 6, 5],
      tint: BUBBLE_BROWN,
    },
    {
      name: 'holder-menu',
      sheet: BUBBLE_SHEET,
      region: [10, 190, 25, 22],
      slices: [5, 5, 6, 5],
      tint: BUBBLE_BLUE,
    },
    {
      name: 'avatar-well',
      sheet: PLAIN_SHEET,
      region: [0, 29, 18, 18],
      slices: [6],
      tint: WELL_GRAY,
    },
  ],
  icons: [
    { name: 'avatar-home', bundle: 'habbo-room-ui-com.hab', sheet: 'icon_home' },
    { name: 'motto-crocodile', sheet: 'sticker_croco' },
    { name: 'avatar-menu-pointer', sheet: BUBBLE_SHEET, region: [10, 230, 13, 9], tint: BUBBLE_BROWN },
    { name: 'holder-menu-pointer', sheet: BUBBLE_SHEET, region: [10, 230, 13, 9], tint: BUBBLE_BLUE },
    { name: 'avatar-menu-fold', sheet: ICON_SHEET, region: [54, 6, 10, 5] },
    { name: 'avatar-menu-unchecked', sheet: PLAIN_SHEET, region: [410, 100, 15, 15] },
    { name: 'avatar-menu-checked', sheet: PLAIN_SHEET, region: [410, 116, 15, 15] },
    { name: 'avatar-menu-club', sheet: ICON_SHEET, region: [0, 16, 15, 15] },
  ],
};
