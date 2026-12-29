import type { PanelArt } from './panel-art.ts';

export const SIGNS_ART: PanelArt = {
  fileName: 'signs.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    { name: 'sign-11', sheet: 'sign_icon_heart' },
    { name: 'sign-12', sheet: 'sign_icon_skull' },
    ...[13, 14, 15, 16, 17].map((sign) => ({ name: `sign-${sign}`, sheet: `sign_icon_${sign}` })),
  ],
};
