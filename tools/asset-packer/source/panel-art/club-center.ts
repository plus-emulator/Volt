import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const CLUB_CENTER_ART: PanelArt = {
  fileName: 'club-center.css',
  bundle: WINDOW_BUNDLE,
  parts: omitOffState([
    ...cutThickButtons('club-buy-button', [0x54, 0xc3, 0x2e]),
    ...cutThickButtons('club-button', [0x33, 0x99, 0xcc]),
  ]),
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
  icons: [
    { name: 'club-mark', sheet: 'vip_icon_medium' },
    { name: 'club-gift', bundle: WINDOW_BUNDLE, sheet: 'habbo_icons_png', region: [96, 0, 15, 10] },
    { name: 'club-emblem', bundle: WINDOW_BUNDLE, sheet: 'habbo_icons_png', region: [177, 49, 85, 41] },
  ],
};
