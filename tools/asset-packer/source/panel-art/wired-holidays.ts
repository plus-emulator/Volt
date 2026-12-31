import type { PanelArt } from './panel-art.ts';

const describeScene = (scene: string, sparks: string, shade: string | undefined): PanelArt => ({
  fileName: `wired-holidays-${scene}.css`,
  bundle: 'habbo-user-defined-room-events-com.hab',
  icons: [
    { name: 'holiday-scene', sheet: `wired_holidays_${scene}_png` },
    { name: 'holiday-sparks', sheet: `wired_holidays_${sparks}_png` },
    { name: 'holiday-snow', sheet: 'wired_holidays_snow_png' },
    ...(shade ? [{ name: 'holiday-shade', sheet: `wired_holidays_${shade}_png` }] : []),
  ],
});

export const WIRED_SKY_ART = describeScene('sky', 'fireworks', 'shade');
export const WIRED_CITY_ART = describeScene('city', 'celebration', undefined);
