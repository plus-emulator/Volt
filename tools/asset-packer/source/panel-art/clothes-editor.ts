import { cutThickButtons, GARMENT_TABS } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const CLOTHES_EDITOR_ART: PanelArt = {
  fileName: 'clothes-editor.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [...cutThickButtons('thick-button'), ...cutThickButtons('thick-main-button', [0x00, 0xaa, 0x00])],
  icons: [
    ...['generic', 'head', 'torso', 'legs', 'misc', 'effects', 'wardrobe'].map((tab) => ({
      name: `closet-${tab}`,
      sheet: `avatar_editor_tabs_ae_tabs_${tab}`,
    })),
    ...Object.entries(GARMENT_TABS).map(([type, tab]) => ({
      name: `garment-${type}-off`,
      sheet: `avatar_editor_tabs_${tab}_off`,
    })),
    { name: 'gender-M', sheet: 'avatar_editor_tabs_gender_male' },
    { name: 'gender-M-off', sheet: 'avatar_editor_tabs_gender_male_off' },
    { name: 'gender-F', sheet: 'avatar_editor_tabs_gender_female' },
    { name: 'gender-F-off', sheet: 'avatar_editor_tabs_gender_female_off' },
    { name: 'effects-wand', sheet: 'avatar_editor_tabs_effects_fx' },
    { name: 'garment-hilite', sheet: 'avatar_editor_parts_hilite' },
    { name: 'swatch-frame', sheet: 'avatar_editor_editor_clr_13x21_1' },
    { name: 'swatch-frame-chosen', sheet: 'avatar_editor_editor_clr_13x21_3' },
    { name: 'garment-none', sheet: 'avatar_editor_generic_remove_selection' },
    { name: 'club-small', sheet: 'icons_hc_icon_small' },
    { name: 'garment-sold', sheet: 'icons_wearable' },
    { name: 'figure-turn', sheet: 'avatar_editor_rotate_avatar_button' },
    { name: 'slot-keep', sheet: 'icons_forward_small' },
    { name: 'slot-wear', sheet: 'icons_back_small' },
    { name: 'slot-empty', sheet: 'avatar_editor_wardrobe_wardrobe_empty_slot' },
    { name: 'wardrobe-club', sheet: 'pursearea_hc_icon' },
  ],
};
