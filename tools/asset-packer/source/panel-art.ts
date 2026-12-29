import type { SkinIcon } from './skin-parts.ts';

export interface PanelArt {
  readonly fileName: string;
  readonly bundle: string;
  readonly icons: readonly SkinIcon[];
}

const WIRED_CATEGORIES = ['trigger', 'action', 'condition', 'selector', 'addon', 'variable'];
const WIRED_MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const WIRED_TURNS = ['cw', 'ccw'];
const TROPHY_METALS = ['gold', 'silver', 'bronze'];

export const PANEL_ART: readonly PanelArt[] = [
  {
    fileName: 'wired.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      ...WIRED_CATEGORIES.map((category) => ({
        name: `wired-${category}`,
        sheet: `wired_type_icons_icon_${category}`,
      })),
      ...WIRED_MOVES.map((move) => ({ name: `move-${move}`, sheet: `wired_styles_illumina_move_${move}` })),
      ...WIRED_TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `wired_styles_illumina_rotate_${turn}` })),
    ],
  },
  {
    fileName: 'furniture.css',
    bundle: 'habbo-room-ui-com.hab',
    icons: [
      ...TROPHY_METALS.map((metal) => ({ name: `plaque-${metal}`, sheet: `trophy_bg_${metal}` })),
      { name: 'sticky-note', sheet: 'stickie_blanco' },
      { name: 'light-switched-off', sheet: 'dimmer_info' },
      { name: 'gift-card', sheet: 'giftcard_blank' },
      { name: 'gift-star', sheet: 'gift_icon_background' },
    ],
  },
];
