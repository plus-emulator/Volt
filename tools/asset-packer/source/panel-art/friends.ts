import type { PanelArt } from './panel-art.ts';

const FRIEND_SHEETS = 'room_invite open_homepage remove_friend follow_friend start_chat ask_for_friend search';

export const FRIENDS_ART: PanelArt = {
  fileName: 'friends.css',
  bundle: 'habbo-friend-list-com.hab',
  icons: FRIEND_SHEETS.split(' ').map((sheet) => ({
    name: `friend-${sheet.replaceAll('_', '-')}`,
    sheet: `${sheet}_png`,
  })),
};
