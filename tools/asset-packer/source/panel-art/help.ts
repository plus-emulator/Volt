import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ANSWER_SHEET = 'illumina_light_radio_button_png';
const PAGE_SHEET = 'illumina_light_progress_indicator_etched_png';

const LARGE_BUTTON_COLUMNS = { '': 110, '-hovered': 170, '-pressed': 140 };

const cutLargeButtons = (name: string, color: SkinTint['color']): readonly SkinPart[] =>
  Object.entries(LARGE_BUTTON_COLUMNS).map(([state, left]) => ({
    name: `${name}${state}`,
    sheet: 'habbo_skin_ubuntu_png',
    region: [left, 190, 20, 34],
    slices: [6, 6, 7],
    tint: { color, rows: Number.POSITIVE_INFINITY },
  }));

export const HELP_ART: PanelArt = {
  fileName: 'help.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'help-duck', sheet: 'help_help_duck' },
    { name: 'help-link', sheet: 'icons_link_icon' },
    { name: 'help-bully', sheet: 'help_illustrations_bully' },
    { name: 'help-notification', sheet: 'help_notification' },
    { name: 'help-information', sheet: 'common_info_icon_grey' },
    { name: 'help-previous', sheet: 'help_habboway_prev' },
    { name: 'help-next', sheet: 'help_habboway_next' },
    { name: 'help-dove', sheet: 'help_habboway_dove_on' },
    { name: 'help-dove-off', sheet: 'help_habboway_dove_off' },
    { name: 'help-dove-explaining', sheet: 'help_habboway_dove_quizz' },
    { name: 'help-correct', sheet: 'help_habboway_correct' },
    { name: 'help-wrong', sheet: 'help_habboway_wrong' },
    { name: 'help-wrong-answer', sheet: 'help_decline_icon' },
    { name: 'help-answer', sheet: ANSWER_SHEET, region: [0, 0, 11, 12] },
    { name: 'help-answer-chosen', sheet: ANSWER_SHEET, region: [0, 12, 11, 12] },
    { name: 'help-page', sheet: PAGE_SHEET, region: [0, 0, 10, 11] },
    { name: 'help-page-shown', sheet: PAGE_SHEET, region: [10, 0, 10, 11] },
  ],
  parts: [
    ...cutLargeButtons('help-gray-button', [0xaa, 0xaa, 0xaa]),
    ...cutLargeButtons('help-green-button', [0x00, 0xaa, 0x00]),
    ...cutLargeButtons('help-red-button', [0xaa, 0x00, 0x00]),
    { name: 'help-sunk', sheet: 'illumina_light_border_sunk_png', region: [0, 0, 30, 30], slices: [14, 6, 4, 12] },
  ],
};
