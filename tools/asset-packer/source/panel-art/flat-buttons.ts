import type { Region, SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const cutFlatButton = (name: string, region: Region): SkinPart => ({
  name,
  sheet: 'habbo_blue_skin_png',
  region,
  slices: [3],
});

export const FLAT_BUTTONS_ART: PanelArt = {
  fileName: 'flat-buttons.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    cutFlatButton('flat-night-button', [89, 100, 9, 22]),
    cutFlatButton('flat-night-button-hovered', [89, 146, 9, 22]),
    cutFlatButton('flat-night-button-pressed', [109, 100, 9, 22]),
  ],
  icons: [],
};
