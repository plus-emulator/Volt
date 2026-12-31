import { CHOOSER_TABS } from './wired.ts';
import type { SkinIcon, SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const STYLE = 'midnight';
const ARROW: SkinTint['color'] = [0xdf, 0xe6, 0xf1];
const EVERY_ROW = Number.POSITIVE_INFINITY;
const ARROW_SHEET = 'habbo_icons_png';
const MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const TURNS = ['cw', 'ccw'];
const HOLDERS = [
  { name: 'furni', color: [0xed, 0xd1, 0x63], hoveredColor: [0xeb, 0xcd, 0x57] },
  { name: 'users', color: [0x52, 0xd0, 0x55], hoveredColor: [0x48, 0xce, 0x4b] },
  { name: 'global', color: [0x3b, 0xca, 0xd7], hoveredColor: [0x31, 0xc7, 0xd5] },
  { name: 'context', color: [0xe5, 0x9f, 0x67], hoveredColor: [0xe3, 0x98, 0x5b] },
] as const;
const DELAYS = ['standard', 'precise'];
const PICK_LISTS = ['1', '2'];

const SKIN = `illumina_${STYLE}_wired`;
const OWN = `wired_styles_${STYLE}_illumina`;
const SHARED = 'wired_styles_dark_illumina';
const BUTTON = `${SKIN}_button_unetched_png`;
const SELECT = `${SKIN}_dropmenu_png`;
const PIECE_SHEET = `${SKIN}_button_multi_png`;
const PIECE_ENDS = [
  { name: 'piece-start', left: 3, slices: [4, 0, 4, 4] },
  { name: 'piece-end', left: 18, slices: [4, 4, 4, 0] },
] as const;
const PIECE_MIDDLE_LEFT = 10;
const PRESSED_SHIFT = 24;
const PIECE_STATES = [
  { suffix: '', top: 5, shift: 0 },
  ...HOLDERS.flatMap(({ color, hoveredColor, name }) => [
    { suffix: `-${name}`, top: 25, shift: PRESSED_SHIFT, tint: { color, rows: EVERY_ROW } },
    { suffix: `-${name}-hovered`, top: 25, shift: 0, tint: { color: hoveredColor, rows: EVERY_ROW } },
  ]),
];
const CHOOSER_TINT: SkinTint = { color: [0xca, 0xd2, 0xdc], rows: EVERY_ROW };
const TINT = { color: ARROW, rows: EVERY_ROW };

const PARTS: readonly SkinPart[] = [
  { name: 'button', sheet: BUTTON, region: [0, 0, 11, 28], slices: [8, 4, 8, 6] },
  { name: 'button-hovered', sheet: BUTTON, region: [0, 86, 11, 28], slices: [8, 4, 8, 6] },
  { name: 'button-pressed', sheet: BUTTON, region: [0, 50, 11, 28], slices: [8, 4, 8, 6] },
  { name: 'field', sheet: `${SKIN}_input_chat_png`, region: [0, 0, 29, 29], slices: [4, 4, 5, 4] },
  { name: 'wired-select', sheet: SELECT, region: [0, 0, 10, 22], slices: [6, 0, 6, 6] },
  { name: 'wired-select-end', sheet: SELECT, region: [146, 0, 6, 22], slices: [6, 0] },
  ...PIECE_ENDS.flatMap(({ left, name, slices }) =>
    PIECE_STATES.map(
      ({ shift, suffix, top, ...state }): SkinPart => ({
        name: `${name}${suffix}`,
        sheet: PIECE_SHEET,
        region: [left + shift, top, 4, 18],
        slices,
        ...state,
      }),
    ),
  ),
];

const ICONS: readonly SkinIcon[] = [
  { name: 'unchecked', sheet: `${SKIN}_checkbox_basic_png`, region: [0, 23, 19, 20] },
  { name: 'checked', sheet: `${SKIN}_checkbox_basic_png`, region: [0, 0, 19, 20] },
  { name: 'unchosen', sheet: `${SKIN}_radio_button_png`, region: [0, 0, 11, 12] },
  { name: 'chosen', sheet: `${SKIN}_radio_button_png`, region: [0, 12, 11, 12] },
  { name: 'slider-track', sheet: `${OWN}_slider_bg` },
  { name: 'slider-thumb', sheet: `${OWN}_slider_obj` },
  { name: 'wired-select-arrow', sheet: `${SKIN}_dropmenu_png`, region: [16, 3, 17, 16] },
  { name: 'arrow-left', sheet: ARROW_SHEET, region: [20, 0, 10, 9], tint: TINT },
  { name: 'arrow-right', sheet: ARROW_SHEET, region: [31, 0, 10, 9], tint: TINT },
  { name: 'section-open', sheet: `${OWN}_uparrow` },
  { name: 'section-folded', sheet: `${OWN}_downarrow` },
  { name: 'box-menu', sheet: `${SKIN}_button_frame_menu_png`, region: [0, 0, 20, 20] },
  { name: 'banner-left', sheet: `${OWN}_bg_left` },
  { name: 'banner-right', sheet: `${OWN}_bg_right` },
  ...DELAYS.map((delay) => ({ name: `delay-${delay}`, sheet: `${OWN}_delay_${delay}` })),
  ...PICK_LISTS.map((list) => ({ name: `picks-${list}`, sheet: `${SHARED}_furni_picks_${list}` })),
  ...HOLDERS.map(({ name }) => ({ name: `source-${name}`, sheet: `${SHARED}_icon_source_${name}` })),
  ...MOVES.map((move) => ({ name: `move-${move}`, sheet: `${SHARED}_move_${move}` })),
  ...TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `${SHARED}_rotate_${turn}` })),
  ...PIECE_STATES.map(
    ({ shift, suffix, top, ...state }): SkinIcon => ({
      name: `piece-middle${suffix}`,
      sheet: PIECE_SHEET,
      region: [PIECE_MIDDLE_LEFT + shift, top, 1, 18],
      ...state,
    }),
  ),
  { name: 'pick-variable', bundle: 'habbo-user-defined-room-events-com.hab', sheet: 'icon_variable_reference_png' },
  { name: 'randomize', sheet: 'wired_variablefx_randomize' },
  { name: 'chooser-down', sheet: ARROW_SHEET, region: [54, 6, 10, 5], tint: CHOOSER_TINT },
  { name: 'chooser-branch', sheet: ARROW_SHEET, region: [48, 0, 5, 10], tint: CHOOSER_TINT },
  { name: 'chooser-clear', sheet: `${OWN}_var_picker_cancel_search` },
  ...CHOOSER_TABS.map((tab) => ({ name: `chooser-${tab}`, sheet: `${OWN}_var_picker_${tab}` })),
  { name: 'more-tiles', sheet: `${OWN}_enlarge_image` },
  { name: 'fewer-tiles', sheet: `${OWN}_reduce_image` },
];

const nameForStyle = <Art extends SkinIcon | SkinPart>(art: Art): Art => ({ ...art, name: `${STYLE}-${art.name}` });

export const WIRED_BOX: PanelArt = {
  fileName: `wired-box-${STYLE}.css`,
  bundle: 'habbo-window-manager-com.hab',
  parts: PARTS.map(nameForStyle),
  icons: ICONS.map(nameForStyle),
};
