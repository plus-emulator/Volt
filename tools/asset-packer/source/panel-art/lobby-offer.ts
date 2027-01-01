import { cutThickButtons } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const LOBBY_OFFER_ART: PanelArt = {
  fileName: 'lobby-offer.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: cutThickButtons('lobby-offer-button', [0x1d, 0xa1, 0x00]),
  icons: [],
};
