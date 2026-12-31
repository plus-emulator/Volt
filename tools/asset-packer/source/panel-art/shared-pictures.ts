import { cutLargeButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';
import { INPUT_EDGE, INPUT_FILL } from './people.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const TURN_BUTTON_ART: PanelArt = {
  fileName: 'turn-button.css',
  bundle: WINDOW_BUNDLE,
  parts: cutLargeButtons('turn-button'),
  icons: [],
};

export const MAGNIFIER_ART: PanelArt = {
  fileName: 'magnifier.css',
  bundle: WINDOW_BUNDLE,
  icons: [{ name: 'magnifier', sheet: 'roomtools_magnifier' }],
};

export const USE_LIMITS_ART: PanelArt = {
  fileName: 'use-limits.css',
  bundle: WINDOW_BUNDLE,
  icons: [
    { name: 'cannot-trade', sheet: 'inventory_furni_no_trade_icon' },
    { name: 'cannot-recycle', sheet: 'inventory_furni_no_recycle_icon' },
  ],
};

export const CLEAR_SEARCH_ART: PanelArt = {
  fileName: 'clear-search.css',
  bundle: WINDOW_BUNDLE,
  icons: [{ name: 'clear-search', sheet: 'icons_close' }],
};

export const ETCHED_FIELD_ART: PanelArt = {
  fileName: 'etched-field.css',
  bundle: WINDOW_BUNDLE,
  parts: [{ ...INPUT_FILL, name: 'etched-field', region: INPUT_EDGE.region, under: INPUT_FILL.region }],
  icons: [],
};

export const CREDIT_COIN_ART: PanelArt = {
  fileName: 'credit-coin.css',
  bundle: WINDOW_BUNDLE,
  icons: [{ name: 'credit-coin', sheet: 'pursearea_credits_icon2' }],
};

export const SEARCHING_ART: PanelArt = {
  fileName: 'searching.css',
  bundle: WINDOW_BUNDLE,
  icons: [{ name: 'searching', sheet: 'habbo_icons_png', region: [181, 0, 63, 15] }],
};
