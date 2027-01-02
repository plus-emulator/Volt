export type Region = readonly [x: number, y: number, width: number, height: number];

export interface SkinTint {
  readonly color: readonly [red: number, green: number, blue: number];
  readonly rows?: number;
}

interface SkinCover {
  readonly region: Region;
  readonly top: number;
  readonly hasOwnColor?: boolean;
}

export interface SkinPart {
  readonly name: string;
  readonly sheet: string;
  readonly region: Region;
  readonly slices: readonly number[];
  readonly tint?: SkinTint;
  readonly shine?: Region;
  readonly cover?: SkinCover;
}

export interface SkinIcon {
  readonly name: string;
  readonly bundle?: string;
  readonly sheet: string;
  readonly region?: Region;
  readonly tint?: SkinTint;
  readonly opacity?: number;
  readonly shine?: Region;
}

const UBUNTU_SHEET = 'habbo_skin_ubuntu_png';
const PLAIN_SHEET = 'habbo_blue_skin_png';
const TITLE_BAR_ROWS = 33;
const WINDOW_BLUE: SkinTint = { color: [0x41, 0x8d, 0xb0], rows: TITLE_BAR_ROWS };
const NIGHT_BROWN: SkinTint = { color: [0x3b, 0x39, 0x33] };
const MAIN_ACTION_GREEN: SkinTint = { color: [0x00, 0xaa, 0x00] };

const TRAIL_GREEN: SkinTint = { color: [0x44, 0xa8, 0x8d] };
const BAR_BROWN: SkinTint = { color: [0x3b, 0x39, 0x33] };
const COUNT_RED: SkinTint = { color: [0xee, 0x29, 0x24] };
const FRIEND_GREEN: SkinTint = { color: [0x9d, 0xbf, 0x5a] };
const FRIEND_LIGHT: SkinTint = { color: [0xd3, 0xf7, 0x94] };
const FINDER_BLUE: SkinTint = { color: [0x74, 0xdb, 0xfa] };
const FINDER_LIGHT: SkinTint = { color: [0x91, 0xe1, 0xf9] };
const OFFER_BROWN: SkinTint = { color: [0xb0, 0x60, 0x1c] };
const FEATURE_SHEET = 'skin_ubuntu_bg_9';
const FRIEND_BAR_BUNDLE = 'habbo-friend-bar-com.hab';

const ARROW_SHEET = 'habbo_icons_png';
const ARROW_GRAY: SkinTint = { color: [0x5f, 0x5f, 0x5f] };

const LIMITED_DIGITS: readonly SkinIcon[] = [1, 6, 9, 14, 19, 24, 29, 34, 39, 44].map((left, digit) => ({
  name: `limited-digit-${digit}`,
  sheet: 'unique_item_label_number_glyphs',
  region: [left, 0, digit === 1 ? 2 : 4, 5],
}));

const BUTTON_STATES = [
  { suffix: '', x: 32 },
  { suffix: '-hovered', x: 44 },
  { suffix: '-pressed', x: 57 },
  { suffix: '-off', x: 69 },
] as const;

export const listButtonParts = (name: string, y: number, tint?: SkinTint): readonly SkinPart[] =>
  BUTTON_STATES.map(({ suffix, x }) => ({
    name: `${name}${suffix}`,
    sheet: PLAIN_SHEET,
    region: [x, y, suffix === '-hovered' ? 12 : 11, 22],
    slices: [5],
    ...(tint && { tint }),
  }));

export const omitOffState = (parts: readonly SkinPart[]): readonly SkinPart[] =>
  parts.filter(({ name }) => !name.endsWith('-off'));

const SCROLLBAR_ICONS: readonly SkinIcon[] = [
  { name: 'scroll-up', sheet: UBUNTU_SHEET, region: [160, 70, 77, 16] },
  { name: 'scroll-down', sheet: UBUNTU_SHEET, region: [160, 140, 77, 16] },
  { name: 'scroll-left', sheet: UBUNTU_SHEET, region: [260, 70, 16, 57] },
  { name: 'scroll-right', sheet: UBUNTU_SHEET, region: [330, 70, 16, 57] },
  { name: 'scroll-track', sheet: UBUNTU_SHEET, region: [160, 130, 77, 2] },
  { name: 'scroll-track-horizontal', sheet: UBUNTU_SHEET, region: [320, 70, 2, 17] },
  { name: 'thumb-top', sheet: UBUNTU_SHEET, region: [160, 90, 57, 5] },
  { name: 'thumb-grip', sheet: UBUNTU_SHEET, region: [160, 100, 57, 16] },
  { name: 'thumb-bottom', sheet: UBUNTU_SHEET, region: [160, 119, 57, 5] },
  { name: 'thumb-left', sheet: UBUNTU_SHEET, region: [280, 70, 5, 57] },
  { name: 'thumb-grip-horizontal', sheet: UBUNTU_SHEET, region: [290, 70, 16, 57] },
  { name: 'thumb-right', sheet: UBUNTU_SHEET, region: [309, 70, 5, 57] },
];

export const SKIN_PARTS: readonly SkinPart[] = [
  { name: 'window', sheet: UBUNTU_SHEET, region: [10, 10, 26, 55], slices: [33, 10, 10], tint: WINDOW_BLUE },
  { name: 'card', sheet: UBUNTU_SHEET, region: [80, 10, 20, 20], slices: [8], tint: NIGHT_BROWN },
  { name: 'field', sheet: PLAIN_SHEET, region: [0, 29, 18, 18], slices: [6] },
  { name: 'select', sheet: PLAIN_SHEET, region: [164, 0, 24, 22], slices: [3, 20, 3, 3] },
  { name: 'tab', sheet: UBUNTU_SHEET, region: [70, 100, 20, 32], slices: [0, 9] },
  { name: 'tab-hovered', sheet: UBUNTU_SHEET, region: [40, 100, 22, 32], slices: [0, 9] },
  { name: 'tab-chosen', sheet: UBUNTU_SHEET, region: [10, 100, 22, 32], slices: [0, 9] },
  ...listButtonParts('button', 75),
  ...listButtonParts('main-button', 75, MAIN_ACTION_GREEN),
  ...listButtonParts('night-button', 175),
  { name: 'count', sheet: UBUNTU_SHEET, region: [10, 190, 25, 22], slices: [6, 6, 7, 6], tint: COUNT_RED },
  { name: 'friend-tab', sheet: UBUNTU_SHEET, region: [80, 10, 20, 20], slices: [8], tint: FRIEND_GREEN },
  { name: 'friend-tab-hovered', sheet: UBUNTU_SHEET, region: [80, 10, 20, 20], slices: [8], tint: FRIEND_LIGHT },
  { name: 'finder-tab', sheet: UBUNTU_SHEET, region: [80, 10, 20, 20], slices: [8], tint: FINDER_BLUE },
  { name: 'finder-tab-hovered', sheet: UBUNTU_SHEET, region: [80, 10, 20, 20], slices: [8], tint: FINDER_LIGHT },
  { name: 'offer-bar', sheet: FEATURE_SHEET, region: [0, 0, 13, 14], slices: [7, 6, 6, 6], tint: OFFER_BROWN },
];

export const SKIN_ICONS: readonly SkinIcon[] = [
  { name: 'close', sheet: UBUNTU_SHEET, region: [140, 10, 19, 20] },
  { name: 'close-hovered', sheet: UBUNTU_SHEET, region: [200, 10, 19, 20] },
  { name: 'close-pressed', sheet: UBUNTU_SHEET, region: [170, 10, 19, 20] },
  { name: 'unchecked', sheet: PLAIN_SHEET, region: [410, 0, 15, 15] },
  { name: 'checked', sheet: PLAIN_SHEET, region: [410, 16, 15, 15] },
  { name: 'unchosen', sheet: PLAIN_SHEET, region: [428, 0, 16, 16] },
  { name: 'chosen', sheet: PLAIN_SHEET, region: [428, 16, 16, 16] },
  { name: 'arrow-left', sheet: ARROW_SHEET, region: [20, 0, 10, 9], tint: ARROW_GRAY },
  { name: 'arrow-right', sheet: ARROW_SHEET, region: [31, 0, 10, 9], tint: ARROW_GRAY },
  { name: 'arrow-up', sheet: ARROW_SHEET, region: [10, 0, 9, 10], tint: ARROW_GRAY },
  { name: 'arrow-down', sheet: ARROW_SHEET, region: [0, 0, 9, 10], tint: ARROW_GRAY },
  { name: 'slider-track', sheet: 'wired_styles_volter_slider_bg', tint: ARROW_GRAY },
  { name: 'slider-thumb', sheet: 'toolbar_memenu_settings_slider_button' },
  ...SCROLLBAR_ICONS,
  { name: 'hotel-view', sheet: 'bottom_bar_logo' },
  { name: 'home-room', sheet: 'bottom_bar_home' },
  { name: 'navigator', sheet: 'bottom_bar_navigator' },
  { name: 'progress', sheet: 'bottom_bar_progression' },
  { name: 'catalogue', sheet: 'bottom_bar_shop' },
  { name: 'snowstorm', sheet: 'bottom_bar_games' },
  { name: 'warehouse', sheet: 'bottom_bar_buildersclub' },
  { name: 'inventory', sheet: 'bottom_bar_inventory' },
  { name: 'camera', sheet: 'bottom_bar_camera' },
  { name: 'portrait-backdrop', sheet: 'bottom_bar_memenu_bg' },
  { name: 'portrait-ring', sheet: 'bottom_bar_memenu_circle' },
  { name: 'friends', sheet: 'friend_bar_all_friends' },
  { name: 'find-friends', sheet: 'friend_bar_search_habbos' },
  { name: 'conversations', sheet: 'friend_bar_friendlist_messenger' },
  { name: 'conversations-lit', sheet: 'friend_bar_friendlist_messenger_notify_0' },
  { name: 'conversations-dim', sheet: 'friend_bar_friendlist_messenger_notify_1' },
  { name: 'friend-news', sheet: 'friend_bar_event_notification_icon' },
  { name: 'bar-divider', sheet: 'bottom_bar_divider_1px' },
  { name: 'browse-backdrop', sheet: 'friend_bar_friends_browse_bg', tint: BAR_BROWN },
  { name: 'new-friend', bundle: FRIEND_BAR_BUNDLE, sheet: 'find_friends_icon_png' },
  { name: 'online-ring', sheet: 'notification_friendonline_circle' },
  { name: 'online-start', sheet: 'notification_friendonline_left' },
  { name: 'online-middle', sheet: 'notification_friendonline_middle' },
  { name: 'online-arrow', sheet: 'notification_friendonline_slide' },
  { name: 'message', sheet: 'friend_bar_friendlist_chat' },
  { name: 'follow', sheet: 'friend_bar_friendlist_go_room' },
  { name: 'friend-profile', sheet: 'friend_bar_friendlist_eye' },
  { name: 'profile', sheet: 'me_menu_me_profile' },
  { name: 'figure', sheet: 'me_menu_me_clothing' },
  { name: 'groups', sheet: 'me_menu_me_groups' },
  { name: 'own-rooms', sheet: 'me_menu_me_rooms' },
  { name: 'forums', sheet: 'me_menu_me_forums' },
  { name: 'talents', sheet: 'me_menu_me_talents' },
  { name: 'actions', sheet: 'reward_track_tasks_dance' },
  { name: 'staff', sheet: 'me_menu_me_guide' },
  { name: 'room', sheet: 'roomtools_gear' },
  { name: 'zoom-in', sheet: 'roomtools_zoom_in' },
  { name: 'zoom-out', sheet: 'roomtools_zoom_out' },
  { name: 'tools-arrow', sheet: 'roomtools_minimizebutton' },
  { name: 'past-chat', sheet: 'roomtools_chat_history' },
  { name: 'praise', sheet: 'roomtools_like' },
  { name: 'room-link', sheet: 'navigation_icon_weblink' },
  { name: 'visited-rooms', sheet: 'roomtools_history_open_icon' },
  { name: 'trail-end', sheet: 'roomtools_history_forward_bg', tint: TRAIL_GREEN },
  { name: 'trail-middle', sheet: 'roomtools_history_open_bg', tint: TRAIL_GREEN },
  { name: 'previous-room', sheet: 'roomtools_history_back_icon' },
  { name: 'next-room', sheet: 'roomtools_history_forward_icon' },
  { name: 'wired', sheet: 'bottom_bar_wired_menu' },
  { name: 'settings', sheet: 'pursearea_settings_icon' },
  { name: 'club', sheet: 'pursearea_hc_icon' },
  { name: 'earnings', sheet: 'pursearea_icon_earnings' },
  { name: 'fold', sheet: 'newnavigator_button_category_collapse' },
  { name: 'unfold', sheet: 'newnavigator_button_category_expand' },
  { name: 'visitors', sheet: 'newnavigator_icon_usercount' },
  { name: 'doorbell', sheet: 'newnavigator_doormode_doorbell_small' },
  { name: 'password', sheet: 'newnavigator_doormode_password_small' },
  { name: 'hidden', sheet: 'newnavigator_doormode_invisible_small' },
  { name: 'home', sheet: 'newnavigator_icon_home_no' },
  { name: 'home-chosen', sheet: 'newnavigator_icon_home_yes' },
  { name: 'favourite', sheet: 'newnavigator_icon_fav_no' },
  { name: 'favourite-chosen', sheet: 'newnavigator_icon_fav_yes' },
  { name: 'report', sheet: 'newnavigator_report_room' },
  { name: 'room-card', sheet: 'newnavigator_button_show_room_info' },
  { name: 'group-room', sheet: 'newnavigator_icon_group' },
  { name: 'relationship-heart', sheet: 'relationship_status_heart' },
  { name: 'relationship-smile', sheet: 'relationship_status_smile' },
  { name: 'relationship-skull', sheet: 'relationship_status_bobba' },
  { name: 'habbicon-picker', sheet: 'icon_habbicon_fav' },
  { name: 'bubble-block', sheet: 'common_chat_style_block' },
  { name: 'card-close', sheet: PLAIN_SHEET, region: [377, 116, 15, 15] },
  { name: 'pen', sheet: 'common_small_pen' },
  { name: 'buy-one', sheet: 'infostand_furni_shop' },
  { name: 'card-profile', sheet: ARROW_SHEET, region: [149, 0, 13, 11] },
  { name: 'limited-plate', sheet: 'unique_item_large_tile_upright' },
  ...LIMITED_DIGITS,
  { name: 'sticky-note', sheet: 'habbicons_sticky_note' },
  { name: 'sticky-note-clip', sheet: 'habbicons_clip' },
  { name: 'sticky-note-fold', sheet: 'habbicons_sticky_note2' },
  { name: 'credits', sheet: 'pursearea_credits_icon' },
  { name: 'duckets', sheet: 'pursearea_duckets_icon' },
  { name: 'diamonds', sheet: 'pursearea_diamond_icon' },
  { name: 'season-stars', sheet: ARROW_SHEET, region: [360, 16, 22, 22] },
  { name: 'season-snowflakes', sheet: ARROW_SHEET, region: [57, 16, 21, 20] },
  { name: 'season-letters', sheet: ARROW_SHEET, region: [631, 37, 17, 15] },
  { name: 'season-popsicles', sheet: ARROW_SHEET, region: [419, 41, 11, 19] },
  { name: 'logout', sheet: 'pursearea_logout_icon' },
  { name: 'unseen', sheet: 'pursearea_unseen_indicator' },
  { name: 'bubble-picker', sheet: 'common_chat_styles' },
];
