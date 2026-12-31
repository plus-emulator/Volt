import type { PanelArt } from './panel-art.ts';

export const WIRED_PROJECTILE_ART: PanelArt = {
  fileName: 'wired-projectile.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [],
  icons: [0, 1, 2, 3].map((system) => ({
    name: `turn-system-${system}`,
    sheet: `wired_misc_directional_system_${system}_png`,
  })),
};
