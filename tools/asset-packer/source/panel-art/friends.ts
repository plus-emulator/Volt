import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const FRIEND_SHEETS = 'room_invite open_homepage remove_friend follow_friend start_chat ask_for_friend search';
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
    { ...ANSWER_SHEET, name: 'friend-accept', region: [65, 0, 16, 14], tint: ACCEPT_GREEN },
    { ...ANSWER_SHEET, name: 'friend-decline', region: [81, 0, 14, 14], tint: DECLINE_RED },
    { ...ANSWER_SHEET, name: 'friend-profile-window', region: [149, 0, 15, 11] },
  ],
};
