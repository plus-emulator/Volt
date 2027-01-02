import type { PanelArt } from './panel-art.ts';

const ARROW_STATES = { '': 'active', '-hovered': 'hilite', '-off': 'inactive' };

export const SEASONAL_CALENDAR_ART: PanelArt = {
  fileName: 'seasonal-calendar.css',
  bundle: 'habbo-quest-engine-com.hab',
  icons: [
    ...Object.entries(ARROW_STATES).flatMap(([state, sheet]) => [
      { name: `strip-back${state}`, sheet: `arrow_back_${sheet}` },
      { name: `strip-next${state}`, sheet: `arrow_next_${sheet}` },
    ]),
    {
      name: 'calendar-lock',
      bundle: 'habbo-window-manager-com.hab',
      sheet: 'habbo_icons_png',
      region: [78, 16, 20, 24],
    },
    { name: 'calendar-done', sheet: 'calendar_quest_complete' },
    { name: 'strip-stripe-start', sheet: 'stripe_mask_L' },
    { name: 'strip-stripe-end', sheet: 'stripe_mask_R' },
  ],
};
