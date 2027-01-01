import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

export const PHOTO_ART: PanelArt = {
  fileName: 'photo.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: omitOffState(cutThickButtons('photo-button', [0xde, 0x45, 0x37])),
  icons: [
    { name: 'photo-bin', sheet: 'common_trashcan_small' },
    { name: 'photo-close', sheet: 'habbo_skin_ubuntu_png', region: [140, 10, 19, 20] },
    { name: 'photo-flag', sheet: 'icons_flag' },
    { name: 'photo-next', sheet: 'camera_browse_ffwd' },
  ],
};
