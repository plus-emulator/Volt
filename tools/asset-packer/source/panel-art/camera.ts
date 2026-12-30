import { THICK_BUTTONS } from '../sheet-names.ts';
import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const WHOLE_PICTURE = Number.POSITIVE_INFINITY;
const CANCEL_RED: SkinTint = { color: [0xff, 0x00, 0x00], rows: WHOLE_PICTURE };
const CAPTURE_GREEN: SkinTint = { color: [0x00, 0xff, 0x00], rows: WHOLE_PICTURE };

const tintButtons = (name: string, tint: SkinTint): readonly SkinPart[] =>
  THICK_BUTTONS.map((button) => ({ ...button, name: button.name.replace('thick-button', name), tint }));

export const CAMERA_ART: PanelArt = {
  fileName: 'camera.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [...tintButtons('thumbnail-cancel', CANCEL_RED), ...tintButtons('thumbnail-capture', CAPTURE_GREEN)],
  icons: [
    { name: 'camera-body', sheet: 'camera_cam_bg' },
    { name: 'viewfinder', sheet: 'camera_viewfinder' },
    { name: 'shutter', sheet: 'camera_camera_btn' },
    { name: 'shutter-hovered', sheet: 'camera_cam_btn_hi' },
    { name: 'shutter-pressed', sheet: 'camera_camera_btn_down' },
    { name: 'effect-locked', sheet: 'camera_locked' },
  ],
};
