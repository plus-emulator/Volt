import type { SkinIcon, SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUTTON_ROWS = { '': 0, '-hovered': 86, '-pressed': 50 };
const CLOSE_COLUMNS = { '': 0, '-hovered': 52, '-pressed': 26 };
const INPUT_SHEET = 'illumina_light_input_chat_png';
const INPUT_FILL = { sheet: INPUT_SHEET, region: [30, 0, 29, 29], slices: [8, 5, 5, 5] } as const;
const SCROLLBAR_SHEET = 'illumina_light_scrollbar_vertical_png';

const CONVERSATION_PARTS: readonly SkinPart[] = [
  ...Object.entries(BUTTON_ROWS).map(
    ([state, top]): SkinPart => ({
      name: `conversation-button${state}`,
      sheet: 'illumina_light_button_default_png',
      region: [0, top, 11, 28],
      slices: [8, 4, 8, 6],
    }),
  ),
  {
    name: 'conversation-glow',
    sheet: 'illumina_light_button_default_png',
    region: [11, 0, 50, 50],
    slices: [19],
    tint: { color: [0xbb, 0xbb, 0xbb], rows: 50 },
  },
  {
    name: 'conversation-face',
    sheet: 'illumina_light_border_sunk_png',
    region: [0, 0, 30, 30],
    slices: [14, 6, 4, 12],
  },
  {
    name: 'conversation-bubble',
    sheet: 'illumina_light_bubble_chat_bg_png',
    region: [0, 0, 29, 29],
    slices: [5, 4, 7, 4],
  },
  { name: 'conversation-edge', sheet: INPUT_SHEET, region: [0, 0, 29, 29], slices: [4, 4, 5, 4] },
  { ...INPUT_FILL, name: 'conversation-field' },
  { ...INPUT_FILL, name: 'conversation-invitation', tint: { color: [0xd1, 0xef, 0xde], rows: 29 } },
  { name: 'conversation-thumb', sheet: SCROLLBAR_SHEET, region: [0, 0, 9, 9], slices: [4] },
  { name: 'conversation-track', sheet: SCROLLBAR_SHEET, region: [10, 0, 9, 9], slices: [2] },
];

const CONVERSATION_ICONS: readonly SkinIcon[] = [
  ...Object.entries(CLOSE_COLUMNS).map(
    ([state, left]): SkinIcon => ({
      name: `conversation-end${state}`,
      sheet: 'illumina_light_button_frame_close_png',
      region: [left, 0, 20, 20],
    }),
  ),
  { name: 'conversation-visit', sheet: 'messenger_visit_icon' },
  { name: 'conversation-profile', sheet: 'messenger_profile_icon' },
  { name: 'conversation-earlier', sheet: 'help_habboway_prev' },
  { name: 'conversation-later', sheet: 'help_habboway_next' },
  { name: 'conversation-unread', sheet: 'common_chat_indicator' },
  { name: 'conversation-arrow', sheet: 'illumina_light_bubble_chat_arrow_png' },
];

export const PEOPLE_ART: PanelArt = {
  fileName: 'people.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: CONVERSATION_PARTS,
  icons: [
    ...CONVERSATION_ICONS,
    { name: 'profile-rooms', sheet: 'extended_profile_rooms' },
    { name: 'profile-badges', sheet: 'badge_rarity_badges_emblem' },
    { name: 'profile-level', sheet: 'extended_profile_icon_level' },
    { name: 'conversation-caution', sheet: 'messenger_caution' },
    { name: 'conversation-invitation', sheet: 'messenger_notification_icon' },
    { name: 'conversation-habbicons', sheet: 'habbicons_habbicons_dm' },
    { name: 'profile-favourite', sheet: 'extended_profile_make_favourite' },
    { name: 'profile-favourite-chosen', sheet: 'extended_profile_clear_favourite' },
    { name: 'profile-group-rooms', sheet: 'newnavigator_group_base_icon' },
    { name: 'group-list-owned', sheet: 'newnavigator_icon_group_owner' },
    { name: 'group-list-administered', sheet: 'newnavigator_icon_group_admin' },
  ],
};
