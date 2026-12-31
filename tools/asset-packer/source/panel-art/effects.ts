import type { Region, SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ROOM_BUNDLE = 'habbo-room-ui-com.hab';

const cutFlatButton = (name: string, region: Region): SkinPart => ({
  name,
  sheet: 'habbo_blue_skin_png',
  region,
  slices: [3],
});

export const EFFECTS_ART: PanelArt = {
  fileName: 'effects.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    cutFlatButton('flat-night-button', [89, 100, 9, 22]),
    cutFlatButton('flat-night-button-hovered', [89, 146, 9, 22]),
    cutFlatButton('flat-night-button-pressed', [109, 100, 9, 22]),
  ],
  icons: [
    { name: 'effect-play', bundle: ROOM_BUNDLE, sheet: 'memenu_fx_play' },
    { name: 'effect-pause', bundle: ROOM_BUNDLE, sheet: 'memenu_fx_pause' },
  ],
};
