import type { PanelArt } from './panel-art.ts';

const WIRED_CATEGORIES = ['trigger', 'action', 'condition', 'selector', 'addon', 'variable'];
const WIRED_MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const WIRED_TURNS = ['cw', 'ccw'];

export const WIRED_ART: PanelArt = {
  fileName: 'wired.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    ...WIRED_CATEGORIES.map((category) => ({
      name: `wired-${category}`,
      sheet: `wired_type_icons_icon_${category}`,
    })),
    ...WIRED_MOVES.map((move) => ({ name: `move-${move}`, sheet: `wired_styles_volter_move_${move}` })),
    ...WIRED_TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `wired_styles_illumina_rotate_${turn}` })),
    { name: 'wired-banner-left', sheet: 'illumina_wired_bg_left' },
    { name: 'wired-banner-right', sheet: 'illumina_wired_bg_right' },
    { name: 'wired-box-lines', sheet: 'wired_box_lines_png' },
  ],
};
