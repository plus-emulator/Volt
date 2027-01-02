import type { PanelArt } from './panel-art.ts';

export const RESOLUTIONS_ART: PanelArt = {
  fileName: 'resolutions.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    {
      name: 'resolution-box',
      sheet: 'illumina_light_border_sunk_png',
      region: [0, 0, 30, 30],
      slices: [14, 6, 4, 12],
    },
  ],
  icons: [
    { name: 'resolution-choice', sheet: 'common_item_unselected' },
    { name: 'resolution-chosen', sheet: 'common_item_selected' },
    { name: 'resolution-star', sheet: 'common_star' },
    { name: 'resolution-glow', sheet: 'icons_hilighter_yellow' },
    { name: 'resolution-rays', sheet: 'common_hilight_big' },
    { name: 'resolution-bar-start', sheet: 'talent_unachieved_left' },
    { name: 'resolution-bar', sheet: 'talent_unachieved_mid' },
    { name: 'resolution-bar-end', sheet: 'talent_unachieved_right' },
    { name: 'resolution-fill-start', sheet: 'talent_achieved_left' },
    { name: 'resolution-fill', sheet: 'talent_achieved_mid' },
  ],
};
