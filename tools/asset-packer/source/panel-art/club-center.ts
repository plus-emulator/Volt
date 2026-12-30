import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const CLUB_CENTER_ART: PanelArt = {
  fileName: 'club-center.css',
  bundle: WINDOW_BUNDLE,
  icons: [
    { name: 'club-cover', sheet: 'hc_center_hc_center_cover' },
    { name: 'club-illustration', sheet: 'hc_center_hc_center_illustration' },
    { name: 'club-note', sheet: 'hc_center_hc_postit_bg' },
    { name: 'club-timer', sheet: 'hc_center_hc_center_timer' },
    { name: 'club-credits', sheet: 'hc_center_hc_center_icon_credits' },
  ],
};

export const CLUB_PAGE_ART: PanelArt = {
  fileName: 'club-page.css',
  bundle: 'habbo-catalog-com.hab',
  icons: [{ name: 'club-mark', sheet: 'vip_icon_medium' }],
};
