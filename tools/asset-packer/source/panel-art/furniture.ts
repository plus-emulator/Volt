import type { SkinIcon } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUBBLE_SHEET = 'habbo_skin_ubuntu_png';
const TROPHY_METALS = ['gold', 'silver', 'bronze'];

export const FURNITURE_ART: PanelArt = {
  fileName: 'furniture.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    ...TROPHY_METALS.flatMap((metal): readonly SkinIcon[] => [
      { name: `plaque-${metal}`, sheet: `trophy_bg_${metal}` },
      { name: `plaque-${metal}-close`, sheet: `trophy_bg_${metal}`, region: [319, 5, 15, 16] },
    ]),
    { name: 'note-paper', sheet: 'stickie_blanco' },
    { name: 'note-paper-close', sheet: 'stickie_close' },
    { name: 'note-paper-bin', sheet: 'stickie_remove' },
    { name: 'name-pen', sheet: 'small_pen' },
    { name: 'light-switched-off', sheet: 'dimmer_info' },
    { name: 'dimmer-slider-track', sheet: 'dimmer_slider_base' },
    { name: 'dimmer-slider-thumb', sheet: 'dimmer_slider_button' },
    { name: 'dimmer-color', sheet: 'dimmer_color_button' },
    { name: 'dimmer-color-chosen', sheet: 'dimmer_color_selected' },
    { name: 'dimmer-color-frame', sheet: 'dimmer_color_frame' },
    { name: 'gift-card', sheet: 'giftcard_blank' },
    { name: 'product-backdrop', sheet: 'use_product_preview_bg_png' },
  ],
};

export const FURNITURE_CARD_ART: PanelArt = {
  fileName: 'furniture-card.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'card-profile-hovered', sheet: 'habbo_icons_png', region: [165, 0, 13, 11] },
    { name: 'seed-rarity-plate', sheet: 'rarity_item_rarity_preview_bg' },
    { name: 'furniture-placeholder', sheet: 'placeholder_furni_small_png' },
    { name: 'chest-locked', sheet: 'forum_forum_locked' },
    { name: 'limited-iron', sheet: 'unique_item_large_iron' },
    { name: 'limited-glass', sheet: 'unique_item_large_glass_mid' },
    { name: 'limited-glass-top', sheet: 'unique_item_large_glass_top' },
    { name: 'limited-glass-bottom', sheet: 'unique_item_large_glass_bottom' },
    { name: 'limited-glass-shine', sheet: 'unique_item_large_glass_shine' },
  ],
};

const NOTE_PICTURES = ['dreams', 'juninas', 'shakesp', 'vd', 'xmas'];

export const NOTES_ART: PanelArt = {
  fileName: 'notes.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: NOTE_PICTURES.map((picture) => ({ name: `note-${picture}`, sheet: `stickie_${picture}` })),
};

export const MANNEQUIN_ART: PanelArt = {
  fileName: 'mannequin.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    { name: 'mannequin-backdrop', sheet: 'mannequin_preview_bg_png' },
    {
      name: 'mannequin-club',
      bundle: 'habbo-window-manager-com.hab',
      sheet: 'habbo_icons_png',
      region: [17, 16, 16, 16],
    },
  ],
};

export const OPENED_GIFT_ART: PanelArt = {
  fileName: 'opened-gift.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    { name: 'gift-star', sheet: 'gift_icon_background' },
    { name: 'gift-floor', sheet: 'packagecard_icon_floor' },
    { name: 'gift-landscape', sheet: 'packagecard_icon_landscape' },
    { name: 'gift-wallpaper', sheet: 'packagecard_icon_wallpaper' },
  ],
};

export const RECOLOR_ART: PanelArt = {
  fileName: 'recolor.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'recolor-arrow', sheet: 'common_green_arrow_horizontal' },
    { name: 'recolor-swatch', sheet: 'catalogue_color_picker_27x22_color' },
    { name: 'recolor-swatch-border', sheet: 'catalogue_color_picker_27x22_border' },
    { name: 'recolor-swatch-chosen', sheet: 'catalogue_color_picker_27x22_selection' },
  ],
};

export const HIGH_SCORE_ART: PanelArt = {
  fileName: 'high-score.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [{ name: 'high-score-bubble', sheet: BUBBLE_SHEET, region: [10, 190, 25, 22], slices: [5, 5, 6, 5] }],
  icons: [
    { name: 'high-score-cup', sheet: 'high_score_highscore_cup' },
    { name: 'high-score-pointer', sheet: BUBBLE_SHEET, region: [10, 230, 13, 9] },
  ],
};
