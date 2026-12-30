import type { PanelArt } from './panel-art.ts';

export const WIRED_TRADE_ART: PanelArt = {
  fileName: 'wired-trade.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'terms-credits', sheet: 'pursearea_credits_icon2' },
    { name: 'terms-met', sheet: 'common_check_mark' },
    { name: 'terms-not-met', sheet: 'common_cross_mark' },
    { name: 'trade-arrow', sheet: 'inventory_trading_trading_arrow_icon' },
    { name: 'trade-split', sheet: 'inventory_trading_trading_split_icon' },
    { name: 'payment', sheet: 'wired_chests_images_generic_payments' },
    { name: 'game-payment', sheet: 'wired_chests_images_games_payments' },
  ],
};
