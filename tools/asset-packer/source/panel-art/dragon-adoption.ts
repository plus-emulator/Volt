import { listButtonParts } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ADOPTION_PICTURES = ['background', 'evil_frank', 'blue_package', 'purple_package'];

export const DRAGON_ADOPTION_ART: PanelArt = {
  fileName: 'dragon-adoption.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...listButtonParts('blue-dragon-button', 75, { color: [0x27, 0x8b, 0x91], rows: Number.POSITIVE_INFINITY }),
    ...listButtonParts('purple-dragon-button', 75, { color: [0x8b, 0x5f, 0xa6], rows: Number.POSITIVE_INFINITY }),
  ],
  icons: ADOPTION_PICTURES.map((picture) => ({
    name: `dragon-${picture.replace('_', '-')}`,
    sheet: `cursed_dragon_adoption_${picture}`,
  })),
};
