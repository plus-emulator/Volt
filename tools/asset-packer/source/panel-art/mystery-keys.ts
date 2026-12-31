import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const MYSTERY_KEYS_ART: PanelArt = {
  fileName: 'mystery-keys.css',
  bundle: WINDOW_BUNDLE,
  icons: [
    ...['box_base', 'box_overlay', 'key_base', 'key_overlay', 'box_small', 'key_small', 'tracker_border'].map(
      (part) => ({ name: `mystery-${part.replace('_', '-')}`, sheet: `mysterybox_${part}` }),
    ),
    ...['minimize', 'maximize'].map((part) => ({ name: `mystery-${part}`, sheet: `common_${part}_unetched` })),
  ],
};
