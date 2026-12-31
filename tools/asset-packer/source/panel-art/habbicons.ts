import { listButtonParts, omitOffState, type SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const REMOVAL_RED: SkinTint = { color: [0x7a, 0x00, 0x30], rows: Number.POSITIVE_INFINITY };

export const HABBICONS_ART: PanelArt = {
  fileName: 'habbicons.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: omitOffState(listButtonParts('habbicon-removal', 75, REMOVAL_RED)),
  icons: [
    { name: 'habbicon-album', sheet: 'habbicons_habbicons_logo' },
    { name: 'habbicon-pattern', sheet: 'bg_pattern_001' },
    { name: 'habbicon-claimable', sheet: 'icon_notification_corner_mid' },
  ],
};
