import { listButtonParts, type SkinPart, type SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ICON_SHEET = { bundle: 'habbo-window-manager-com.hab', sheet: 'habbo_icons_png' };
const ARROW_BLACK: SkinTint = { color: [0x00, 0x00, 0x00], rows: 10 };
const REJECT_RED: SkinTint = { color: [0xd9, 0x40, 0x36], rows: Number.POSITIVE_INFINITY };
const VISIT_GREEN: SkinTint = { color: [0x47, 0x8c, 0x27], rows: Number.POSITIVE_INFINITY };
const TAB_REGIONS = {
  'group-tab': [457, 0, 11, 20],
  'group-tab-hovered': [444, 23, 11, 20],
  'group-tab-chosen': [444, 0, 11, 20],
} as const;
const TABS: readonly SkinPart[] = Object.entries(TAB_REGIONS).map(([name, region]) => ({
  name,
  sheet: 'habbo_blue_skin_png',
  region,
  slices: [5],
}));
export const ETCHED_BOX: SkinPart = {
  name: 'etched-box',
  sheet: 'illumina_light_border_etched_filled_png',
  region: [0, 0, 9, 9],
  slices: [3],
};

const FORM_SHEET = { bundle: 'habbo-groups-com.hab' };
const EVERY_ROW = Number.POSITIVE_INFINITY;
const NOTICE_BOX = { sheet: 'habbo_blue_skin_png', region: [0, 29, 18, 18], slices: [6] } as const;
const FORM_PARTS: readonly SkinPart[] = [
  { ...NOTICE_BOX, name: 'group-club-box', tint: { color: [0xcc, 0x00, 0x00], rows: EVERY_ROW } },
  { ...NOTICE_BOX, name: 'group-buy-box', tint: { color: [0xff, 0xc3, 0x00], rows: EVERY_ROW } },
  { ...NOTICE_BOX, name: 'group-buy-box-off', tint: { color: [0xaa, 0xaa, 0xaa], rows: EVERY_ROW } },
  {
    name: 'group-slot',
    sheet: 'habbo_blue_skin_png',
    region: [20, 30, 8, 8],
    slices: [3],
    tint: { color: [0xe9, 0xe9, 0xe1], rows: EVERY_ROW },
  },
  {
    name: 'group-slot-previewed',
    sheet: 'habbo_blue_skin_png',
    region: [20, 30, 8, 8],
    slices: [3],
    tint: { color: [0xd8, 0xd6, 0xc9], rows: EVERY_ROW },
  },
  {
    name: 'group-grid',
    sheet: 'habbo_blue_skin_png',
    region: [20, 30, 8, 8],
    slices: [3],
    tint: { color: [0xbe, 0xbb, 0xa5], rows: EVERY_ROW },
  },
  { name: 'group-edged', sheet: 'habbo_blue_skin_png', region: [30, 29, 11, 11], slices: [5] },
];

export const GROUPS_ART: PanelArt = {
  fileName: 'groups.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ETCHED_BOX,
    ...listButtonParts('group-reject-button', 75, REJECT_RED),
    ...listButtonParts('group-visit-button', 75, VISIT_GREEN),
    ...TABS,
    ...FORM_PARTS,
  ],
  icons: [
    { name: 'group-list-owned', sheet: 'newnavigator_icon_group_owner' },
    { name: 'group-list-administered', sheet: 'newnavigator_icon_group_admin' },
    { name: 'group-list-popular', sheet: 'group_groups_trending_icon' },
    { name: 'group-list-newest', sheet: 'group_groups_new_icon' },
    { name: 'group-list-joined', sheet: 'group_groups_small_icon' },
    { name: 'group-list-invitations', sheet: 'group_groups_invites_icon' },
    { name: 'group-list-forums', sheet: 'forum_forum_small_icon' },
    { name: 'group-list-founding', sheet: 'wired_add' },
    { name: 'group-settings', sheet: 'group_groups_settings_icon' },
    { name: 'group-list-pattern', sheet: 'group_groups_header_pattern' },
    { name: 'group-search', sheet: 'group_groups_search_icon' },
    { ...ICON_SHEET, name: 'group-page-previous', region: [42, 0, 5, 10], tint: ARROW_BLACK },
    { ...ICON_SHEET, name: 'group-page-next', region: [48, 0, 5, 10], tint: ARROW_BLACK },
    { ...ICON_SHEET, name: 'group-club', region: [17, 16, 16, 16] },
    { ...ICON_SHEET, name: 'group-club-logo', region: [177, 49, 85, 41] },
    { name: 'group-color-bottom', sheet: 'group_guild_color_btm' },
    { name: 'group-color-top', sheet: 'group_guild_color_top' },
    { ...FORM_SHEET, name: 'group-color-back', sheet: 'color_chooser_bg' },
    { ...FORM_SHEET, name: 'group-color-front', sheet: 'color_chooser_fg' },
    { ...FORM_SHEET, name: 'group-color-chosen', sheet: 'color_chooser_selected' },
    { ...FORM_SHEET, name: 'group-position-grid', sheet: 'position_grid' },
    { ...FORM_SHEET, name: 'group-position-picker', sheet: 'position_picker' },
    { ...FORM_SHEET, name: 'group-part-add', sheet: 'badge_part_add' },
    { ...FORM_SHEET, name: 'group-part-empty', sheet: 'badge_part_empty' },
    { ...FORM_SHEET, name: 'group-part-picked', sheet: 'badge_part_picker' },
  ],
};

export const GROUP_PAGE_ART: PanelArt = {
  fileName: 'group-page.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [{ name: 'group-page-pattern', sheet: 'group_groups_details_header_pattern' }],
};
