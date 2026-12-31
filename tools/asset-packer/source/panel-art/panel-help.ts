import type { SkinIcon } from '../skin-parts.ts';

const HELP_BUTTON = { bundle: 'habbo-window-manager-com.hab', sheet: 'habbo_skin_ubuntu_png' };

export const PANEL_HELP_ICONS: readonly SkinIcon[] = [
  { ...HELP_BUTTON, name: 'panel-help', region: [140, 39, 19, 20] },
  { ...HELP_BUTTON, name: 'panel-help-hovered', region: [200, 39, 19, 20] },
  { ...HELP_BUTTON, name: 'panel-help-pressed', region: [170, 39, 19, 20] },
];
