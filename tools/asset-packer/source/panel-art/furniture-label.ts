import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const FURNITURE_LABEL_ART: PanelArt = {
  fileName: 'furniture-label.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: cutThickButtons('label-ready-button', [0x3f, 0x9f, 0x3f]),
  icons: [],
};
