import type { PanelArt } from './panel-art.ts';
import { INPUT_EDGE, INPUT_FILL } from './people.ts';

export const FLOOR_EDITOR_ART: PanelArt = {
  fileName: 'floor-editor.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { ...INPUT_EDGE, name: 'plan-text-edge' },
    { ...INPUT_FILL, name: 'plan-text-fill' },
  ],
  icons: [
    { name: 'brush-draw', sheet: 'floor_plan_editor_add_tile' },
    { name: 'brush-erase', sheet: 'floor_plan_editor_remove_tile' },
    { name: 'brush-raise', sheet: 'floor_plan_editor_raise_tile' },
    { name: 'brush-lower', sheet: 'floor_plan_editor_sink_tile' },
    { name: 'brush-door', sheet: 'floor_plan_editor_enter_tile' },
    { name: 'floor-editor-logo', sheet: 'floor_plan_editor_logo' },
  ],
};
