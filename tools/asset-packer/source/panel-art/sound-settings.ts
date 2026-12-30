import type { PanelArt } from './panel-art.ts';

export const SOUND_SETTINGS_ART: PanelArt = {
  fileName: 'sound-settings.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'sounds-off', sheet: 'toolbar_memenu_settings_sounds_off_white' },
    { name: 'sounds-off-chosen', sheet: 'toolbar_memenu_settings_sounds_off_color' },
    { name: 'sounds-on', sheet: 'toolbar_memenu_settings_sounds_on_white' },
    { name: 'sounds-on-chosen', sheet: 'toolbar_memenu_settings_sounds_on_color' },
    { name: 'volume-scale', sheet: 'toolbar_memenu_settings_slider_base' },
  ],
};
