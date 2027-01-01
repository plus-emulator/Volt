import { BRIGHT_BOX_STYLES, type BoxStyle, DIM_BOX_STYLES } from './wired-box-styles.ts';
import { CHOOSER_TABS } from './wired.ts';
import type { SkinIcon, SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const EVERY_ROW = Number.POSITIVE_INFINITY;
const ARROW_SHEET = 'habbo_icons_png';
const MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const TURNS = ['cw', 'ccw'];
const DELAYS = ['standard', 'precise'];
const EVENTS_BUNDLE = 'habbo-user-defined-room-events-com.hab';
const TILE_TOOLS = ['add', 'remove', 'reference'];
const TILE_SIDES = {
  north: 'N',
  'north-east': 'NE',
  east: 'E',
  'south-east': 'SE',
  south: 'S',
  'south-west': 'SW',
  west: 'W',
  'north-west': 'NW',
};

interface ButtonState {
  readonly name: string;
  readonly top?: number;
  readonly tint?: SkinTint['color'];
}

const PIECE_ENDS = [
  { name: 'piece-start', left: 3, slices: [4, 0, 4, 4] },
  { name: 'piece-end', left: 18, slices: [4, 4, 4, 0] },
] as const;
const PIECE_MIDDLE_LEFT = 10;
const PRESSED_SHIFT = 24;
const HOVERED_BUTTON = 86;
const PRESSED_BUTTON = 50;

const tintEveryRow = (color: SkinTint['color']): SkinTint => ({ color, rows: EVERY_ROW });

const fade = (opacity: number | undefined) => opacity && { opacity };

const listPieceStates = ({ holders }: BoxStyle) => [
  { suffix: '', top: 5, shift: 0 },
  ...holders.flatMap(({ chosen, hovered, name }) => [
    { suffix: `-${name}`, top: 25, shift: PRESSED_SHIFT, tint: tintEveryRow(chosen) },
    { suffix: `-${name}-hovered`, top: 25, shift: 0, tint: tintEveryRow(hovered) },
  ]),
];

const describeButton = (sheet: string, { name, tint, top = 0 }: ButtonState): SkinPart => ({
  name,
  sheet,
  region: [0, top, 11, 28],
  slices: [8, 4, 8, 6],
  ...(tint && { tint: tintEveryRow(tint) }),
});

const listButtonStates = ({ picks }: BoxStyle): readonly ButtonState[] => [
  { name: 'button' },
  { name: 'button-hovered', top: HOVERED_BUTTON },
  { name: 'button-pressed', top: PRESSED_BUTTON },
  ...picks.flatMap(({ chosen, hovered, name }) => [
    { name: `pick-${name}-chosen`, top: PRESSED_BUTTON, tint: chosen },
    { name: `pick-${name}-hovered`, top: HOVERED_BUTTON, tint: hovered },
  ]),
];

const TILE_ICONS: readonly SkinIcon[] = [
  { name: 'tile', sheet: 'floor_editor_tile_base_png', tint: tintEveryRow([0x33, 0x33, 0x33]) },
  { name: 'tile-chosen', sheet: 'floor_editor_tile_base_png', tint: tintEveryRow([0x00, 0x66, 0xcc]) },
  { name: 'tile-reference', sheet: 'floor_editor_tile_entry_png' },
  ...Object.entries(TILE_SIDES).map(([side, letters]) => ({
    name: `tiles-${side}`,
    sheet: `fp_border_${letters}_png`,
  })),
].map((icon) => ({ ...icon, bundle: EVENTS_BUNDLE }));

const listParts = (style: BoxStyle): readonly SkinPart[] => {
  const { select, skin } = style;
  return [
    ...listButtonStates(style).map((state) => describeButton(`${skin}_button_unetched_png`, state)),
    { name: 'field', sheet: `${skin}_input_chat_png`, region: [0, 0, 29, 29], slices: [4, 4, 5, 4] },
    { name: 'wired-select', sheet: select.sheet, region: [select.left, select.top, 10, 22], slices: [6, 0, 6, 6] },
    { name: 'wired-select-end', sheet: select.sheet, region: [select.left + 146, select.top, 6, 22], slices: [6, 0] },
    ...PIECE_ENDS.flatMap(({ left, name, slices }) =>
      listPieceStates(style).map(
        ({ shift, suffix, top, ...state }): SkinPart => ({
          name: `${name}${suffix}`,
          sheet: `${skin}_button_multi_png`,
          region: [left + shift, top, 4, 18],
          slices,
          ...state,
        }),
      ),
    ),
  ];
};

const listIcons = (style: BoxStyle): readonly SkinIcon[] => {
  const { art, chooserArrow, holders, picks, select, sharedArt, skin, stepArrow } = style;
  const tint = art.tint && tintEveryRow(art.tint);
  const chooserTint = tintEveryRow(chooserArrow);
  const stepTint = tintEveryRow(stepArrow);
  return [
    { name: 'unchecked', sheet: `${skin}_checkbox_basic_png`, region: [0, 23, 19, 20] },
    { name: 'checked', sheet: `${skin}_checkbox_basic_png`, region: [0, 0, 19, 20] },
    { name: 'unchosen', sheet: `${skin}_radio_button_png`, region: [0, 0, 11, 12] },
    { name: 'chosen', sheet: `${skin}_radio_button_png`, region: [0, 12, 11, 12] },
    { name: 'slider-track', sheet: art.sliderTrack, ...(tint && { tint }) },
    { name: 'slider-thumb', sheet: art.sliderThumb },
    { name: 'wired-select-arrow', sheet: select.sheet, region: [select.left + 16, select.top + 3, 17, 16] },
    { name: 'arrow-left', sheet: ARROW_SHEET, region: [20, 0, 10, 9], tint: stepTint },
    { name: 'arrow-right', sheet: ARROW_SHEET, region: [31, 0, 10, 9], tint: stepTint },
    { name: 'section-open', sheet: `${art.fold}_uparrow`, ...(tint && { tint }) },
    { name: 'section-folded', sheet: `${art.fold}_downarrow`, ...(tint && { tint }) },
    { name: 'box-menu', sheet: `${skin}_button_frame_menu_png`, region: [0, 0, 20, 20] },
    { name: 'banner-left', sheet: `${art.banner}_bg_left`, ...fade(art.leftOpacity) },
    { name: 'banner-right', sheet: `${art.banner}_bg_right`, ...fade(art.rightOpacity) },
    ...DELAYS.map((delay) => ({ name: `delay-${delay}`, sheet: `${art.pictures}_delay_${delay}` })),
    ...picks.map(({ name }) => ({ name: `picks-${name}`, sheet: `${sharedArt}_furni_picks_${name}` })),
    ...holders.map(({ name }) => ({ name: `source-${name}`, sheet: `${sharedArt}_icon_source_${name}` })),
    ...MOVES.map((move) => ({ name: `move-${move}`, sheet: `${sharedArt}_move_${move}` })),
    ...TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `${sharedArt}_rotate_${turn}` })),
    ...listPieceStates(style).map(
      ({ shift, suffix, top, ...state }): SkinIcon => ({
        name: `piece-middle${suffix}`,
        sheet: `${skin}_button_multi_png`,
        region: [PIECE_MIDDLE_LEFT + shift, top, 1, 18],
        ...state,
      }),
    ),
    { name: 'pick-variable', bundle: EVENTS_BUNDLE, sheet: 'icon_variable_reference_png' },
    { name: 'randomize', sheet: 'wired_variablefx_randomize' },
    { name: 'chooser-down', sheet: ARROW_SHEET, region: [54, 6, 10, 5], tint: chooserTint },
    { name: 'chooser-branch', sheet: ARROW_SHEET, region: [48, 0, 5, 10], tint: chooserTint },
    { name: 'chooser-clear', sheet: `${art.chooser}_cancel_search` },
    ...CHOOSER_TABS.map((tab) => ({ name: `chooser-${tab}`, sheet: `${art.chooser}_${tab}` })),
    { name: 'open-editor', sheet: `${art.pictures}_message_editor_popout` },
    { name: 'more-tiles', sheet: `${art.pictures}_enlarge_image` },
    { name: 'fewer-tiles', sheet: `${art.pictures}_reduce_image` },
    { name: 'remove-input', sheet: 'wired_input_remove' },
    ...TILE_TOOLS.map((tool) => ({ name: `${tool}-tiles`, sheet: `wired_${tool}` })),
    ...TILE_ICONS,
  ];
};

export const WIRED_BOX_ART: readonly PanelArt[] = [...DIM_BOX_STYLES, ...BRIGHT_BOX_STYLES].map((style) => ({
  fileName: `wired-box-${style.name}.css`,
  bundle: 'habbo-window-manager-com.hab',
  scope: `[data-wired-style="${style.name}"]`,
  parts: listParts(style),
  icons: listIcons(style),
}));
