import type { PanelArt } from './panel-art.ts';

export const INVENTORY_ART: PanelArt = {
  fileName: 'inventory.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'can-trade', sheet: 'inventory_furni_trade_icon' },
    { name: 'cannot-trade', sheet: 'inventory_furni_no_trade_icon' },
    { name: 'can-recycle', sheet: 'inventory_furni_recycle_icon' },
    { name: 'cannot-recycle', sheet: 'inventory_furni_no_recycle_icon' },
    { name: 'offer-open', sheet: 'inventory_trading_trading_unlocked_icon' },
    { name: 'offer-locked', sheet: 'inventory_trading_trading_locked_icon' },
  ],
};

export const EMPTY_INVENTORY_ART: PanelArt = {
  fileName: 'empty-inventory.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [{ name: 'inventory-empty', sheet: 'inventory_inventory_empty' }],
};
