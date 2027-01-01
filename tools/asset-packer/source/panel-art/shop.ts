import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

const CATALOGUE_BUNDLE = 'habbo-catalog-com.hab';
const PRICE_EDGE = { sheet: 'habbo_skin_ubuntu_png', region: [80, 10, 20, 20], slices: [8] } as const;

export const SHOP_ART: PanelArt = {
  fileName: 'shop.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...cutThickButtons('place-one', [0xdd, 0xa1, 0x00]),
    ...cutThickButtons('place-many', [0x0a, 0x9b, 0xc5]),
    ...cutThickButtons('offer-button', [0x4f, 0xaf, 0x4f]),
    { ...PRICE_EDGE, name: 'price-credits', tint: { color: [0xe4, 0xc5, 0x7d] } },
    { ...PRICE_EDGE, name: 'price-duckets', tint: { color: [0xab, 0xc6, 0xd7] } },
    { ...PRICE_EDGE, name: 'price-points', tint: { color: [0x89, 0xd3, 0xc8] } },
    { ...PRICE_EDGE, name: 'price-mixed' },
  ],
  icons: [
    { name: 'offer-seal', sheet: 'catalogue_ufo_pricebg' },
    { name: 'offer-club', sheet: 'habbo_icons_png', region: [96, 0, 16, 10] },
    { name: 'offer-vip', sheet: 'habbo_icons_png', region: [113, 0, 19, 10] },
    { name: 'preview-pose', sheet: 'avatar_editor_tabs_ae_tabs_generic', region: [10, 0, 22, 22] },
    { name: 'badge-stage', sheet: 'catalogue_badge_background' },
    { name: 'badge-added', bundle: CATALOGUE_BUNDLE, sheet: 'catalog_icon_badge_included' },
    { name: 'ninja-added', bundle: CATALOGUE_BUNDLE, sheet: 'catalog_icon_ninja_effect_included' },
    { name: 'ninja-stage', sheet: 'catalogue_effects_ninja' },
    { name: 'bundle', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_pic_deal_icon_narrow' },
    { name: 'bundle-stage', bundle: CATALOGUE_BUNDLE, sheet: 'ctlg_dyndeal_background' },
    { name: 'bundle-star', sheet: 'catalogue_bundle_star' },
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
