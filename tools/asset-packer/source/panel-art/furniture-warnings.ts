import type { PanelArt } from './panel-art.ts';

export const FURNITURE_WARNINGS_ART: PanelArt = {
  fileName: 'furniture-warnings.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'gift-warning', sheet: 'catalogue_icon_alert_s' },
    { name: 'gift-trusted', sheet: 'catalogue_ui2_checkmark_m' },
    { name: 'gift-staff-card', sheet: 'catalogue_giftcard_staff' },
    { name: 'gift-staff-star', sheet: 'catalogue_giftcard_icon_bgstar' },
    { name: 'gift-staff', sheet: 'catalogue_giftcard_staff_icon' },
    { name: 'gift-stranger', bundle: 'habbo-room-ui-com.hab', sheet: 'gift_incognito' },
  ],
};
