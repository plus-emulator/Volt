import type { PanelArt } from './panel-art.ts';

export const CAMERA_ART: PanelArt = {
  fileName: 'camera.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'camera-body', sheet: 'camera_cam_bg' },
    { name: 'viewfinder', sheet: 'camera_viewfinder' },
    { name: 'shutter', sheet: 'camera_camera_btn' },
    { name: 'shutter-hovered', sheet: 'camera_cam_btn_hi' },
    { name: 'shutter-pressed', sheet: 'camera_camera_btn_down' },
    { name: 'effect-locked', sheet: 'camera_locked' },
  ],
};
