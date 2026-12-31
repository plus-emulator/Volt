import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const FRIEND_SHEETS =
  'room_invite open_homepage remove_friend follow_friend start_chat ask_for_friend search arrow_down_black arrow_down_white arrow_right_black arrow_right_white';
const BUTTON_SHEET = { bundle: 'habbo-window-manager-com.hab', sheet: 'habbo_blue_skin_png' };
const TRAY_REGION = [0, 29, 18, 18] as const;
const ANSWER_SHEET = { bundle: 'habbo-window-manager-com.hab', sheet: 'habbo_icons_png' };
const ACCEPT_GREEN: SkinTint = { color: [0x33, 0xcc, 0x00], rows: 14 };
const DECLINE_RED: SkinTint = { color: [0xff, 0x33, 0x33], rows: 14 };

export const FRIENDS_ART: PanelArt = {
  fileName: 'friends.css',
  bundle: 'habbo-friend-list-com.hab',
  icons: [
    ...FRIEND_SHEETS.split(' ').map((sheet) => ({
      name: `friend-${sheet.replaceAll('_', '-')}`,
      sheet: `${sheet}_png`,
    })),
    { ...ANSWER_SHEET, name: 'friend-accept', region: [65, 0, 16, 13], tint: ACCEPT_GREEN },
    { ...ANSWER_SHEET, name: 'friend-decline', region: [82, 0, 13, 13], tint: DECLINE_RED },
    { ...ANSWER_SHEET, name: 'friend-drop', region: [54, 6, 10, 5], tint: { color: [0, 0, 0], rows: 5 } },
    { ...ANSWER_SHEET, name: 'friend-profile-window', region: [149, 0, 15, 11] },
    { ...ANSWER_SHEET, name: 'friend-profile-window-hovered', region: [165, 0, 15, 11] },
    { ...BUTTON_SHEET, sheet: 'var_picker_cancel_search', name: 'friend-clear' },
    { ...BUTTON_SHEET, name: 'friend-tool', region: [89, 0, 9, 22] },
    { ...BUTTON_SHEET, name: 'friend-tool-hovered', region: [89, 46, 9, 22] },
    { ...BUTTON_SHEET, name: 'friend-tool-pressed', region: [109, 0, 9, 22] },
    { ...BUTTON_SHEET, name: 'friend-tool-off', region: [99, 0, 9, 22] },
    { ...BUTTON_SHEET, sheet: 'illumina_light_border_etched_png', name: 'friend-choices' },
    { ...BUTTON_SHEET, name: 'friend-sheet', region: TRAY_REGION },
    { ...BUTTON_SHEET, name: 'friend-tray', region: TRAY_REGION, tint: { color: [0xd9, 0xd9, 0xd9], rows: 18 } },
    { ...BUTTON_SHEET, name: 'friend-search-tray', region: TRAY_REGION, tint: { color: [0x84, 0x84, 0x84], rows: 18 } },
  ],
};
