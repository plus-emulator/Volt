import { GARMENT_TABS } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const CLOTHES_ART: PanelArt = {
  fileName: 'clothes.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: Object.entries(GARMENT_TABS).map(([type, tab]) => ({
    name: `garment-${type}`,
    sheet: `avatar_editor_tabs_${tab}`,
  })),
};
