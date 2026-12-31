import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WIRED_CATEGORIES = ['trigger', 'action', 'condition', 'selector', 'addon', 'variable'];
const WIRED_MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const WIRED_TURNS = ['cw', 'ccw'];

const WIRED_HOLDERS = ['furni', 'user', 'global', 'context'];
const FAULT_CATEGORIES = ['error', 'warning'];
export const CHOOSER_TABS = ['all', 'recent', 'usermade', 'smart', 'internal', 'search'] as const;
const PLAIN_SHEET = 'habbo_blue_skin_png';
const UBUNTU_SHEET = 'habbo_skin_ubuntu_png';
const EVERY_ROW = Number.POSITIVE_INFINITY;
const SLOT_GRAY: SkinTint = { color: [0xda, 0xda, 0xda], rows: EVERY_ROW };
const VALUE_BLUE: SkinTint = { color: [0xad, 0xe6, 0xff], rows: EVERY_ROW };
const FOLD_GRAY: SkinTint = { color: [0x99, 0x99, 0x99], rows: EVERY_ROW };
const CHOOSER_GRAY: SkinTint = { color: [0x77, 0x77, 0x77], rows: EVERY_ROW };
const DANGER_RED: SkinTint = { color: [0xe3, 0x39, 0x34], rows: EVERY_ROW };

const BUTTON_STATES = [
  { suffix: '', left: 32, width: 11 },
  { suffix: '-hovered', left: 44, width: 12 },
  { suffix: '-pressed', left: 57, width: 11 },
  { suffix: '-off', left: 69, width: 11 },
];

const DANGER_BUTTONS = BUTTON_STATES.map(
  ({ left, suffix, width }): SkinPart => ({
    name: `danger-button${suffix}`,
    sheet: PLAIN_SHEET,
    region: [left, 75, width, 22],
    slices: [5],
    tint: DANGER_RED,
  }),
);

export const WIRED_ART: PanelArt = {
  fileName: 'wired.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'wired-slot', sheet: PLAIN_SHEET, region: [20, 30, 8, 8], slices: [3], tint: SLOT_GRAY },
    { name: 'wired-note', sheet: PLAIN_SHEET, region: [0, 73, 18, 18], slices: [6] },
    { name: 'wired-select', sheet: UBUNTU_SHEET, region: [10, 70, 10, 23], slices: [6, 0, 6, 6] },
    { name: 'wired-select-end', sheet: UBUNTU_SHEET, region: [140, 70, 6, 23], slices: [6, 0] },
    { name: 'wired-bubble', sheet: UBUNTU_SHEET, region: [300, 15, 34, 34], slices: [7, 7, 8, 7] },
    { name: 'wired-value', sheet: UBUNTU_SHEET, region: [10, 190, 25, 22], slices: [5, 5, 6, 5], tint: VALUE_BLUE },
    { name: 'wired-paper', sheet: PLAIN_SHEET, region: [20, 229, 18, 20], slices: [6, 6, 8, 6] },
    ...DANGER_BUTTONS,
  ],
  icons: [
    ...WIRED_CATEGORIES.map((category) => ({
      name: `wired-${category}`,
      sheet: `wired_type_icons_icon_${category}`,
    })),
    ...WIRED_MOVES.map((move) => ({ name: `move-${move}`, sheet: `wired_styles_volter_move_${move}` })),
    ...WIRED_TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `wired_styles_illumina_rotate_${turn}` })),
    { name: 'wired-banner-left', sheet: 'illumina_wired_bg_left' },
    { name: 'wired-banner-right', sheet: 'illumina_wired_bg_right' },
    ...WIRED_HOLDERS.map((holder) => ({
      name: `wired-holder-${holder}`,
      sheet: `icon_wired_variable_${holder}_large_png`,
    })),
    ...FAULT_CATEGORIES.map((category) => ({ name: `wired-${category}`, sheet: `icon_wired_${category}_png` })),
    { name: 'wired-calm', sheet: 'wired_monitor_element1_png' },
    { name: 'wired-trouble', sheet: 'wired_monitor_element2_png' },
    { name: 'wired-page-left', sheet: 'habbo_icons_png', region: [42, 0, 5, 10] },
    { name: 'wired-page-right', sheet: 'habbo_icons_png', region: [48, 0, 5, 10] },
    { name: 'wired-globe', sheet: 'wired_global_placeholder_png' },
    { name: 'wired-bin', sheet: 'forum_forum_hide' },
    { name: 'wired-bubble-pointer', sheet: UBUNTU_SHEET, region: [342, 44, 16, 11] },
    { name: 'wired-value-pointer', sheet: UBUNTU_SHEET, region: [10, 230, 13, 9], tint: VALUE_BLUE },
    { name: 'wired-select-arrow', sheet: UBUNTU_SHEET, region: [20, 72, 22, 20] },
    { name: 'chooser-down', sheet: 'habbo_icons_png', region: [54, 6, 10, 5], tint: CHOOSER_GRAY },
    { name: 'chooser-branch', sheet: 'habbo_icons_png', region: [48, 0, 5, 10], tint: CHOOSER_GRAY },
    { name: 'chooser-clear', sheet: 'var_picker_cancel_search' },
    ...CHOOSER_TABS.map((tab) => ({ name: `chooser-${tab}`, sheet: `var_picker_${tab}` })),
    { name: 'section-open', sheet: 'wired_volter_uparrow', tint: FOLD_GRAY },
    { name: 'section-folded', sheet: 'wired_volter_downarrow', tint: FOLD_GRAY },
    { name: 'wired-box-lines', sheet: 'wired_box_lines_png' },
  ],
};
