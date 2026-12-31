import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

export const FLOOR_EDITOR_ART: PanelArt = {
  fileName: 'floor-editor.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: omitOffState(cutThickButtons('plan-button', [0x0b, 0xb3, 0xe3])),
  icons: [
    { name: 'brush-draw', sheet: 'floor_plan_editor_add_tile', region: [5, 13, 31, 16] },
    { name: 'brush-erase', sheet: 'floor_plan_editor_remove_tile', region: [4, 12, 33, 16] },
    { name: 'brush-raise', sheet: 'floor_plan_editor_raise_tile', region: [5, 7, 29, 26] },
    { name: 'brush-lower', sheet: 'floor_plan_editor_sink_tile', region: [5, 1, 29, 32] },
    { name: 'brush-door', sheet: 'floor_plan_editor_enter_tile', region: [3, 7, 35, 26] },
    { name: 'floor-editor-logo', sheet: 'floor_plan_editor_logo' },
    { name: 'plan-slider-thumb', sheet: 'avatar_editor_avatar_editor_download_icon' },
  ],
};
