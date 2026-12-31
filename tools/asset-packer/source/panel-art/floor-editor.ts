import { cutThickButtons } from '../sheet-names.ts';
import type { SkinPart } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';
import { INPUT_EDGE, INPUT_FILL } from './people.ts';

const TURN_BUTTONS = Object.entries({ '': 110, '-pressed': 140, '-hovered': 170 }).map(
  ([suffix, left]): SkinPart => ({
    name: `turn-button${suffix}`,
    sheet: 'habbo_skin_ubuntu_png',
    region: [left, 190, 20, 34],
    slices: [6, 6, 7, 6],
  }),
);

export const FLOOR_EDITOR_ART: PanelArt = {
  fileName: 'floor-editor.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { ...INPUT_EDGE, name: 'plan-text-edge' },
    { ...INPUT_FILL, name: 'plan-text-fill' },
    ...cutThickButtons('plan-button', [0x0b, 0xb3, 0xe3]),
    ...TURN_BUTTONS,
  ],
  icons: [
    { name: 'brush-draw', sheet: 'floor_plan_editor_add_tile', region: [5, 13, 30, 16] },
    { name: 'brush-erase', sheet: 'floor_plan_editor_remove_tile', region: [4, 12, 33, 16] },
    { name: 'brush-raise', sheet: 'floor_plan_editor_raise_tile', region: [6, 7, 28, 23] },
    { name: 'brush-lower', sheet: 'floor_plan_editor_sink_tile', region: [6, 7, 28, 26] },
    { name: 'brush-door', sheet: 'floor_plan_editor_enter_tile', region: [4, 8, 34, 25] },
    { name: 'floor-editor-logo', sheet: 'floor_plan_editor_logo' },
    { name: 'plan-slider-thumb', sheet: 'avatar_editor_avatar_editor_download_icon' },
    { name: 'plan-zoom', sheet: 'roomtools_magnifier' },
  ],
};
