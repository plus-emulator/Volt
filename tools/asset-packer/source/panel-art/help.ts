import type { PanelArt } from './panel-art.ts';

export const HELP_ART: PanelArt = {
  fileName: 'help.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'help-duck', sheet: 'help_help_duck' },
    { name: 'help-link', sheet: 'icons_link_icon' },
    { name: 'help-bully', sheet: 'help_illustrations_bully' },
    { name: 'help-notification', sheet: 'help_notification' },
  ],
  parts: [
    { name: 'help-sunk', sheet: 'illumina_light_border_sunk_png', region: [0, 0, 30, 30], slices: [14, 6, 4, 12] },
  ],
};
