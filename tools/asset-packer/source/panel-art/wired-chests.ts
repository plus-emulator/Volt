import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';
const REMOVE_GRAY: SkinTint = { color: [0x77, 0x77, 0x77], rows: Number.POSITIVE_INFINITY };
const EXTEND_COLUMNS = { '': 356, '-hovered': 382, '-pressed': 408, '-disabled': 434 };
const COIN_PICTURES = ['light', 'dark'].flatMap((look) =>
  ['zero', 'low', 'medium', 'high'].map((balance) => ({ look, balance })),
);

export const WIRED_CHEST_ART: PanelArt = {
  fileName: 'wired-chest.css',
  bundle: WINDOW_BUNDLE,
  icons: [
    { name: 'chest-notices', sheet: 'wired_chests_bell_icon' },
    { name: 'chest-credits', sheet: 'habbo_icons_png', region: [258, 0, 14, 14] },
    { name: 'chest-settings', sheet: 'wired_chests_gear_icon' },
    { name: 'chest-done', sheet: 'icon_checkmark_small' },
    { name: 'part-remove', sheet: 'common_close_x', tint: REMOVE_GRAY },
    { name: 'chest-empty', sheet: 'wired_chests_images_classic_furni_chest_empty' },
    ...Object.entries(EXTEND_COLUMNS).map(([state, left]) => ({
      name: `chest-extend${state}`,
      sheet: 'habbo_skin_ubuntu_png',
      region: [left, 82, 22, 22] as const,
    })),
  ],
};

export const COIN_CHEST_ART: readonly PanelArt[] = COIN_PICTURES.map(({ balance, look }) => ({
  fileName: `coin-chest-${look}-${balance}.css`,
  bundle: WINDOW_BUNDLE,
  icons: [
    {
      name: `coin-chest-${look}-${balance}`,
      sheet: `wired_chests_images_${look}_coins_chest_balance_${balance}`,
    },
  ],
}));
