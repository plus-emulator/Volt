import type { PanelArt } from './panel-art.ts';

const NEEDLE_COUNT = 24;

export const CAMPAIGN_WIDGETS_ART: PanelArt = {
  fileName: 'campaign-widgets.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    ...Array.from({ length: NEEDLE_COUNT }, (_needle, frame) => ({
      name: `goal-needle-${frame}`,
      sheet: `landing_view_needle_meter_needle${frame}`,
    })),
    { name: 'goal-visit', sheet: 'icons_go_to_room_icon' },
  ],
};
