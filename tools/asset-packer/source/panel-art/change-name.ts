import { listButtonParts } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

export const CHANGE_NAME_ART: PanelArt = {
  fileName: 'change-name.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: listButtonParts('gray-button', 75, { color: [0xbb, 0xbb, 0xbb], rows: Number.POSITIVE_INFINITY }),
  icons: [],
};
