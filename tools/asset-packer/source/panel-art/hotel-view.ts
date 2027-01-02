import type { PanelArt } from './panel-art.ts';

export const HOTEL_VIEW_ART: PanelArt = {
  fileName: 'hotel-view.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'bar-start', sheet: 'achievement_ach_progressbar1' },
    { name: 'bar-middle', sheet: 'achievement_ach_progressbar2' },
    { name: 'bar-end', sheet: 'achievement_ach_progressbar3' },
    { name: 'bar-fill', sheet: 'achievement_ach_progressbar4' },
    { name: 'bar-fill-end', sheet: 'achievement_ach_progressbar5' },
    { name: 'clock-digits', sheet: 'illumina_light_clock_background_png' },
    { name: 'promotion-dot', sheet: 'illumina_light_progress_indicator_flat_png', region: [11, 0, 8, 8] },
    { name: 'promotion-dot-shown', sheet: 'illumina_light_progress_indicator_flat_png', region: [0, 0, 8, 8] },
  ],
};
