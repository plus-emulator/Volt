import type { Region } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const TAB_REGIONS: Readonly<Record<string, Region>> = {
  'low-tab': [457, 0, 11, 21],
  'low-tab-hovered': [444, 23, 11, 21],
  'low-tab-chosen': [444, 0, 11, 21],
};

export const LOW_TABS_ART: PanelArt = {
  fileName: 'low-tabs.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: Object.entries(TAB_REGIONS).map(([name, region]) => ({
    name,
    sheet: 'habbo_blue_skin_png',
    region,
    slices: [5, 5, 1],
  })),
  icons: [],
};
