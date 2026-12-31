import { cutThickButtons } from '../sheet-names.ts';
import { listButtonParts } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';
import { PANEL_HELP_ICONS } from './panel-help.ts';

export const CAMERA_ART: PanelArt = {
  fileName: 'camera.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    ...cutThickButtons('thumbnail-cancel', [0xff, 0x00, 0x00]),
    ...cutThickButtons('thumbnail-capture', [0x00, 0xff, 0x00]),
    ...cutThickButtons('photo-action', [0x00, 0x9e, 0x00]),
    ...listButtonParts('photo-cancel', 75, { color: [0xcc, 0xcc, 0xcc], rows: Number.POSITIVE_INFINITY }),
    { name: 'shot-roll', sheet: 'habbo_skin_ubuntu_png', region: [10, 190, 25, 22], slices: [6, 6, 7, 6] },
  ],
  icons: [
    ...PANEL_HELP_ICONS,
    { name: 'camera-body', sheet: 'camera_cam_bg' },
    { name: 'viewfinder', sheet: 'camera_viewfinder' },
    { name: 'shutter', sheet: 'camera_camera_btn' },
    { name: 'shutter-hovered', sheet: 'camera_cam_btn_hi' },
    { name: 'shutter-pressed', sheet: 'camera_camera_btn_down' },
    { name: 'chosen-shot', sheet: 'camera_photo_border' },
    { name: 'photo-delete', sheet: 'camera_cam_close_x' },
    { name: 'color-effects', sheet: 'camera_icon_colorfilter' },
    { name: 'texture-effects', sheet: 'camera_icon_compositefilter' },
    { name: 'effect', sheet: 'camera_fx_button_outline' },
    { name: 'effect-active', sheet: 'camera_fx_button_active' },
    { name: 'effect-chosen', sheet: 'camera_fx_button_selected' },
    { name: 'effect-locked', sheet: 'camera_locked' },
    { name: 'strength', sheet: 'camera_fx_slider_bottom_active' },
    { name: 'strength-thumb', sheet: 'camera_fx_slider_button' },
    { name: 'price-credits', sheet: 'habbo_icons_png', region: [138, 16, 22, 22] },
    { name: 'price-duckets', sheet: 'habbo_icons_png', region: [160, 16, 22, 22] },
    { name: 'photo-save', sheet: 'tools_tools_download_icon' },
    { name: 'photo-zoom', sheet: 'roomtools_magnifier' },
  ],
};
