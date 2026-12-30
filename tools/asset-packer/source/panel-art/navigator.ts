import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WINDOW_SHEET = 'habbo_skin_ubuntu_png';
const PLAIN_SHEET = 'habbo_blue_skin_png';
const NAVIGATOR_BUNDLE = 'habbo-navigator-com.hab';
const ICON_SHEET = 'habbo_icons_png';
const REFRESH_GREEN: SkinTint = { color: [0x7c, 0xc5, 0x61], rows: Number.POSITIVE_INFINITY };
const BUTTON_STATES = [
  { suffix: '', x: 110 },
  { suffix: '-hovered', x: 170 },
  { suffix: '-pressed', x: 140 },
] as const;

const EVERY_ROW = Number.POSITIVE_INFINITY;
const MODEL_EDGE = { sheet: PLAIN_SHEET, region: [0, 29, 18, 18], slices: [6] } as const;

const BOXES: readonly SkinPart[] = [
  { name: 'room-card', sheet: WINDOW_SHEET, region: [300, 15, 34, 33], slices: [7] },
  { name: 'navigator-box', sheet: PLAIN_SHEET, region: [0, 73, 18, 18], slices: [6] },
  { name: 'navigator-sharp-box', sheet: PLAIN_SHEET, region: [30, 29, 11, 11], slices: [5] },
  { ...MODEL_EDGE, name: 'model', tint: { color: [0xcc, 0xcc, 0xcc], rows: EVERY_ROW } },
  { ...MODEL_EDGE, name: 'chosen-model', tint: { color: [0x6f, 0x82, 0x85], rows: EVERY_ROW } },
  {
    name: 'club-offer',
    sheet: PLAIN_SHEET,
    region: [0, 229, 18, 18],
    slices: [6],
    tint: { color: [0xd4, 0x86, 0x12], rows: EVERY_ROW },
  },
];

export const NAVIGATOR_ART: PanelArt = {
  fileName: 'navigator.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...BOXES,
    ...BUTTON_STATES.map(
      ({ suffix, x }): SkinPart => ({
        name: `refresh-button${suffix}`,
        sheet: WINDOW_SHEET,
        region: [x, 190, 20, 34],
        slices: [6, 6, 7, 6],
        tint: REFRESH_GREEN,
      }),
    ),
  ],
  icons: [
    { name: 'room-card-pointer', sheet: WINDOW_SHEET, region: [338, 24, 11, 18] },
    { name: 'still-scroll-up', sheet: WINDOW_SHEET, region: [220, 70, 17, 16] },
    { name: 'still-scroll-track', sheet: WINDOW_SHEET, region: [220, 130, 17, 2] },
    { name: 'still-scroll-down', sheet: WINDOW_SHEET, region: [220, 140, 17, 16] },
    { name: 'create-room', sheet: 'newnavigator_create_room' },
    { name: 'random-room', sheet: 'newnavigator_random_room' },
    { name: 'promote-room', sheet: 'newnavigator_promote_room' },
    { name: 'room-without-picture', sheet: 'newnavigator_default_room' },
    { name: 'show-pictures', sheet: 'newnavigator_nav_view_thumbs' },
    { name: 'show-list', sheet: 'newnavigator_nav_view_row' },
    { name: 'more-rooms', sheet: 'newnavigator_button_category_show_more' },
    { name: 'fewer-rooms', sheet: 'newnavigator_nav_view_mini' },
    { name: 'save-search', sheet: 'newnavigator_button_quicklink_add' },
    { name: 'forget-search', sheet: 'newnavigator_button_quicklink_remove' },
    { name: 'panel-help', sheet: WINDOW_SHEET, region: [140, 39, 19, 20] },
    { name: 'panel-help-hovered', sheet: WINDOW_SHEET, region: [200, 39, 19, 20] },
    { name: 'panel-help-pressed', sheet: WINDOW_SHEET, region: [170, 39, 19, 20] },
    { name: 'room-settings', sheet: 'newnavigator_room_settings_icon' },
    { name: 'room-event', sheet: 'newnavigator_event_icon' },
    { name: 'clear-search', sheet: 'icons_close' },
    { name: 'room-limit-club', sheet: ICON_SHEET, region: [70, 49, 37, 37] },
    { name: 'name-error', bundle: NAVIGATOR_BUNDLE, sheet: 'popup_arrow_down_png' },
    { name: 'model-size', bundle: NAVIGATOR_BUNDLE, sheet: 'tile_icon_black_png' },
    { name: 'chosen-model-size', bundle: NAVIGATOR_BUNDLE, sheet: 'tile_icon_white_png' },
    { name: 'chosen-model', bundle: NAVIGATOR_BUNDLE, sheet: 'select_arrow_png' },
    { name: 'model-club', sheet: ICON_SHEET, region: [113, 0, 19, 10] },
    { name: 'search-again', sheet: 'newnavigator_refresh_search_icon' },
  ],
};
