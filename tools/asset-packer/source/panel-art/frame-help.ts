import type { PanelArt } from './panel-art.ts';

const WINDOW_SHEET = 'habbo_skin_ubuntu_png';

export const FRAME_HELP_ART: PanelArt = {
  fileName: 'frame-help.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'panel-help', sheet: WINDOW_SHEET, region: [140, 39, 19, 20] },
    { name: 'panel-help-hovered', sheet: WINDOW_SHEET, region: [200, 39, 19, 20] },
    { name: 'panel-help-pressed', sheet: WINDOW_SHEET, region: [170, 39, 19, 20] },
  ],
};
