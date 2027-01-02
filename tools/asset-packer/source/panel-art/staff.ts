import type { PanelArt } from './panel-art.ts';

export const STAFF_ART: PanelArt = {
  fileName: 'staff.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'light-select', sheet: 'habbo_skin_illumina_light_png', region: [5, 184, 37, 22], slices: [6, 22, 6, 6] },
    {
      name: 'staff-tool-hovered',
      sheet: 'illumina_light_border_sunk_png',
      region: [0, 0, 30, 30],
      slices: [14, 6, 4, 12],
    },
  ],
  icons: [
    { name: 'staff-reports', sheet: 'tools_file_icon' },
    { name: 'staff-room', sheet: 'roomtools_history_open_icon' },
    { name: 'staff-chat', sheet: 'roomtools_chat_history' },
    { name: 'staff-player', sheet: 'placeholder_avatar_small_head_cropped_png' },
    { name: 'staff-reported-player', bundle: 'habbo-moderation-com.hab', sheet: 'user_icon_png' },
    { name: 'staff-reported-room', bundle: 'habbo-moderation-com.hab', sheet: 'room_icon_png' },
  ],
};
