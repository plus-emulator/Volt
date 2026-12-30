import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ICON_SHEET = { bundle: 'habbo-window-manager-com.hab', sheet: 'habbo_icons_png' };
const ARROW_BLACK: SkinTint = { color: [0x00, 0x00, 0x00], rows: 10 };
const REJECT_RED: SkinTint = { color: [0xd9, 0x40, 0x36], rows: Number.POSITIVE_INFINITY };
const REJECT_BUTTON_STATES = [
  { suffix: '', x: 32, width: 11 },
  { suffix: '-hovered', x: 44, width: 12 },
  { suffix: '-pressed', x: 57, width: 11 },
] as const;
const REJECT_BUTTON: readonly SkinPart[] = REJECT_BUTTON_STATES.map(({ suffix, width, x }) => ({
  name: `group-reject-button${suffix}`,
  sheet: 'habbo_blue_skin_png',
  region: [x, 75, width, 22],
  slices: [5],
  tint: REJECT_RED,
}));

export const GROUPS_ART: PanelArt = {
  fileName: 'groups.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: REJECT_BUTTON,
  icons: [
    { name: 'group-list-popular', sheet: 'group_groups_trending_icon' },
    { name: 'group-list-newest', sheet: 'group_groups_new_icon' },
    { name: 'group-list-joined', sheet: 'group_groups_small_icon' },
    { name: 'group-list-invitations', sheet: 'group_groups_invites_icon' },
    { name: 'group-list-forums', sheet: 'forum_forum_small_icon' },
    { name: 'group-list-founding', sheet: 'wired_add' },
    { name: 'group-settings', sheet: 'group_groups_settings_icon' },
    { name: 'group-list-pattern', sheet: 'group_groups_header_pattern' },
    { name: 'group-search', sheet: 'group_groups_search_icon' },
    { ...ICON_SHEET, name: 'group-searching', region: [181, 0, 15, 15] },
    { ...ICON_SHEET, name: 'group-page-previous', region: [42, 0, 5, 10], tint: ARROW_BLACK },
    { ...ICON_SHEET, name: 'group-page-next', region: [48, 0, 5, 10], tint: ARROW_BLACK },
  ],
};

export const GROUP_PAGE_ART: PanelArt = {
  fileName: 'group-page.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [{ name: 'group-page-pattern', sheet: 'group_groups_details_header_pattern' }],
};
