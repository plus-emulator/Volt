import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const SNOWSTORM_PLAY_ART: PanelArt = {
  fileName: 'snowstorm-play.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: cutThickButtons('play-button', [0x55, 0xcc, 0x00]),
  icons: [],
};
