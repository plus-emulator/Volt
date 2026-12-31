import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState, type SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ICON_SHEET = 'habbo_icons_png';
const DELETE_RED: SkinTint = { color: [0xbb, 0x22, 0x00], rows: 13 };

export const ROOM_SETTINGS_ART: PanelArt = {
  fileName: 'room-settings.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: omitOffState(cutThickButtons('room-confirm-button', [0xbb, 0x22, 0x00])),
  icons: [
    { name: 'delete-room', sheet: ICON_SHEET, region: [82, 0, 13, 13], tint: DELETE_RED },
    { name: 'friend-profile-window', sheet: ICON_SHEET, region: [149, 0, 15, 11] },
    { name: 'friend-profile-window-hovered', sheet: ICON_SHEET, region: [165, 0, 15, 11] },
    { name: 'name-error', bundle: 'habbo-navigator-com.hab', sheet: 'popup_arrow_down_png' },
  ],
};
