import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const ALERT_ART: PanelArt = {
  fileName: 'alert.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...cutThickButtons('alert-button', [0xef, 0xef, 0xef]),
    ...cutThickButtons('thick-button'),
    ...cutThickButtons('thick-main-button', [0x00, 0xaa, 0x00]),
  ],
  icons: [{ name: 'alert-frank', sheet: 'illumina_alert_illustrations_frank_neutral_png' }],
};
