import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const SKIN_SHEET = 'habbo_blue_skin_png';
const SLOT_GRAY: SkinTint = { color: [0xca, 0xca, 0xca] };

export const INVENTORY_ART: PanelArt = {
  fileName: 'inventory.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'search-bar', sheet: SKIN_SHEET, region: [20, 30, 8, 8], slices: [3], tint: SLOT_GRAY },
    { name: 'item-cell', sheet: SKIN_SHEET, region: [30, 29, 11, 11], slices: [5], tint: SLOT_GRAY },
    { name: 'description', sheet: SKIN_SHEET, region: [20, 30, 8, 8], slices: [3] },
    { name: 'offer-table', sheet: 'illumina_light_border_sunk_png', region: [0, 0, 30, 30], slices: [14, 6, 4, 12] },
    { name: 'chosen-item', sheet: 'inventory_thumb_selected_outline', region: [0, 0, 42, 42], slices: [6] },
  ],
  icons: [
    { name: 'can-trade', sheet: 'inventory_furni_trade_icon' },
    { name: 'can-recycle', sheet: 'inventory_furni_recycle_icon' },
    { name: 'recycle-mark', sheet: 'inventory_thumb_icon_recycle' },
    { name: 'rent-waiting', sheet: 'inventory_thumb_rent_not_started' },
    { name: 'rent-started', sheet: 'inventory_thumb_rent_started' },
    { name: 'rent-ending', sheet: 'inventory_thumb_rent_ending' },
    { name: 'popup-arrow', bundle: 'habbo-inventory-com.hab', sheet: 'popup_arrow_left_png' },
    { name: 'credit-pile', sheet: 'inventory_furni_icon_credits' },
    { name: 'limited-label', sheet: 'unique_item_label_1' },
    { name: 'limited-label-metal', sheet: 'unique_item_label_plaque_metal' },
    { name: 'limited-label-edge', sheet: 'unique_item_label_plaque_border' },
    { name: 'limited-label-studs', sheet: 'unique_item_label_studs' },
    { name: 'limited-label-shine', sheet: 'unique_item_label_glass_shine' },
    { name: 'rarity-label', sheet: 'rarity_item_rarity_item_plaque' },
    { name: 'offer-open', sheet: 'inventory_trading_trading_unlocked_icon' },
    { name: 'offer-locked', sheet: 'inventory_trading_trading_locked_icon' },
    { name: 'trade-flag', sheet: 'icons_panic' },
  ],
};

export const EMPTY_INVENTORY_ART: PanelArt = {
  fileName: 'empty-inventory.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [{ name: 'inventory-empty', sheet: 'inventory_inventory_empty' }],
};
