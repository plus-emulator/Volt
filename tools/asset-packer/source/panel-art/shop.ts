import { cutLargeButtons, cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

const CATALOGUE_BUNDLE = 'habbo-catalog-com.hab';

export const SHOP_ART: PanelArt = {
  fileName: 'shop.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...cutLargeButtons('turn-button'),
    ...cutThickButtons('place-one', [0xdd, 0xa1, 0x00]),
    ...cutThickButtons('place-many', [0x0a, 0x9b, 0xc5]),
    ...cutThickButtons('offer-button', [0x4f, 0xaf, 0x4f]),
  ],
  icons: [
    { name: 'clear-search', sheet: 'icons_close' },
    { name: 'offer-credits', sheet: 'pursearea_credits_icon2' },
    { name: 'offer-seal', sheet: 'catalogue_ufo_pricebg' },
    { name: 'preview-zoom', sheet: 'roomtools_magnifier' },
    { name: 'preview-pose', sheet: 'avatar_editor_tabs_ae_tabs_generic', region: [10, 0, 22, 22] },
    { name: 'cannot-trade', sheet: 'inventory_furni_no_trade_icon' },
    { name: 'cannot-recycle', sheet: 'inventory_furni_no_recycle_icon' },
    { name: 'badge-stage', sheet: 'catalogue_badge_background' },
    { name: 'badge-added', bundle: CATALOGUE_BUNDLE, sheet: 'catalog_icon_badge_included' },
    { name: 'bundle', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_pic_deal_icon_narrow' },
    { name: 'bundle-stage', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_dyndeal_background' },
    { name: 'offer-swatch', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_27x22_2' },
    { name: 'offer-swatch-frame', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_27x22_1' },
    { name: 'offer-swatch-chosen', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_27x22_3' },
    { name: 'trophy-metal', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_40x32_2' },
    { name: 'trophy-metal-frame', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_40x32_1' },
    { name: 'trophy-metal-chosen', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_clr_40x32_3' },
    { name: 'limited-supply', sheet: 'unique_item_large_background_wide' },
    { name: 'limited-sold-out', sheet: 'unique_item_large_na_button_wide' },
    { name: 'limited-gone', sheet: 'unique_item_sold_out_tile' },
    { name: 'placement-full', sheet: 'icons_builder_error_furnilimit' },
    { name: 'placement-outside', sheet: 'icons_builder_error_notroom' },
    { name: 'placement-refused', sheet: 'icons_builder_error_room' },
  ],
};
