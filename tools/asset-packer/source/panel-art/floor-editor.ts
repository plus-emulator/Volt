import type { PanelArt } from './panel-art.ts';

export const FLOOR_EDITOR_ART: PanelArt = {
  fileName: 'floor-editor.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'brush-draw', sheet: 'floor_plan_editor_add_tile' },
    { name: 'brush-erase', sheet: 'floor_plan_editor_remove_tile' },
    { name: 'brush-raise', sheet: 'floor_plan_editor_raise_tile' },
    { name: 'brush-lower', sheet: 'floor_plan_editor_sink_tile' },
    { name: 'brush-door', sheet: 'floor_plan_editor_enter_tile' },
  ],
};
