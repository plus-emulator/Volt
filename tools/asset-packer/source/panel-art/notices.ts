import type { PanelArt } from './panel-art.ts';

export const NOTICES_ART: PanelArt = {
  fileName: 'notices.css',
  bundle: 'habbo-notifications-com.hab',
  icons: [
    { name: 'notice', sheet: 'if_icon_temp_png' },
    {
      name: 'notice-wired',
      bundle: 'habbo-window-manager-com.hab',
      sheet: 'illumina_wired_bg_right',
      opacity: 0.3,
    },
  ],
};
