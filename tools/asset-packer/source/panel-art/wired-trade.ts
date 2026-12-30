import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';

export const WIRED_TRADE_ART: PanelArt = {
  fileName: 'wired-trade.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [{ name: 'terms-bubble', sheet: BUBBLE_SHEET, region: [300, 15, 34, 34], slices: [7, 7, 8] }],
  icons: [
    { name: 'terms-pointer', sheet: BUBBLE_SHEET, region: [338, 24, 11, 18] },
    { name: 'terms', sheet: 'icons_info_grey' },
    { name: 'terms-credits', sheet: 'pursearea_credits_icon2' },
    { name: 'terms-met', sheet: 'common_check_mark' },
    { name: 'terms-not-met', sheet: 'common_cross_mark' },
    { name: 'trade-arrow', sheet: 'inventory_trading_trading_arrow_icon' },
    { name: 'trade-split', sheet: 'inventory_trading_trading_split_icon' },
    { name: 'payment', sheet: 'wired_chests_images_generic_payments' },
    { name: 'game-payment', sheet: 'wired_chests_images_games_payments' },
  ],
};
