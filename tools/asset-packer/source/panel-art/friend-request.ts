import { THICK_BUTTONS } from '../sheet-names.ts';
import type { SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WHOLE_PICTURE = Number.POSITIVE_INFINITY;
const CARD_YELLOW: SkinTint = { color: [0xfa, 0xc9, 0x19], rows: WHOLE_PICTURE };
const ACCEPT_GREEN: SkinTint = { color: [0x00, 0xaa, 0x00], rows: WHOLE_PICTURE };

export const FRIEND_REQUEST_ART: PanelArt = {
  fileName: 'friend-request.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    {
      name: 'request-card',
      sheet: 'habbo_skin_ubuntu_png',
      region: [10, 190, 25, 22],
      slices: [5, 5, 6, 5],
      tint: CARD_YELLOW,
    },
    ...THICK_BUTTONS.map(({ tint: _tint, ...button }) => ({
      ...button,
      name: button.name.replace('thick-button', 'request-button'),
    })),
  ],
  icons: [
    { name: 'request-pointer', sheet: 'habbo_skin_ubuntu_png', region: [10, 230, 13, 9], tint: CARD_YELLOW },
    { name: 'request-accept', sheet: 'habbo_icons_png', region: [65, 0, 16, 13], tint: ACCEPT_GREEN },
    { name: 'request-profile-hovered', sheet: 'habbo_icons_png', region: [165, 0, 13, 11] },
  ],
};
