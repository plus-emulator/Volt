import { listButtonParts, omitOffState, type SkinPart, type SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const CHOICE_SHEET = 'habbo_cutscene_borders_png';
const BUTTON_ROW = 75;
const EVERY_ROW = Number.POSITIVE_INFINITY;
const CONFIRMATION_BLUE: SkinTint = { color: [0x4d, 0xa7, 0xd1], rows: EVERY_ROW };
const WARNING_YELLOW: SkinTint = { color: [0xff, 0xcc, 0x48], rows: EVERY_ROW };
const HELD_BLUE: SkinTint = { color: [0xb8, 0xe2, 0xfc], rows: EVERY_ROW };
const CHOSEN_BLUE: SkinTint = { color: [0x9e, 0xd6, 0xf2], rows: EVERY_ROW };
const REMOVE_GRAY: SkinTint = { color: [0x77, 0x77, 0x77], rows: EVERY_ROW };
const CHOICE_COLUMNS = { '': 0, '-hovered': 10, '-pressed': 20 };
const CHOICE_LAYERS = { face: 18, rim: 28 };

const CHOICE_PARTS = Object.entries(CHOICE_LAYERS).flatMap(([layer, top]) =>
  Object.entries(CHOICE_COLUMNS).map(
    ([state, left]): SkinPart => ({
      name: `choice-${layer}${state}`,
      sheet: CHOICE_SHEET,
      region: [left, top, 9, 9],
      slices: [4],
    }),
  ),
);

export const WIRED_SCREENS_ART: PanelArt = {
  fileName: 'wired-screens.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'choices', sheet: CHOICE_SHEET, region: [0, 0, 17, 17], slices: [8] },
    ...CHOICE_PARTS,
    ...omitOffState([
      ...listButtonParts('confirmation-button', BUTTON_ROW, CONFIRMATION_BLUE),
      ...listButtonParts('warning-button', BUTTON_ROW, WARNING_YELLOW),
      ...listButtonParts('chosen-key', BUTTON_ROW, CHOSEN_BLUE),
    ]),
    ...listButtonParts('held-key', BUTTON_ROW, HELD_BLUE).filter(({ name }) => name.endsWith('-pressed')),
  ],
  icons: [
    { name: 'keyboard-pattern', sheet: 'wired_keyboard_background' },
    { name: 'see-through', sheet: 'dialog_icons_transparency' },
    { name: 'remove-button', sheet: 'common_close_x', tint: REMOVE_GRAY },
    { name: 'remove-line', sheet: 'wired_input_remove' },
  ],
};
