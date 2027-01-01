import type { PanelArt } from './panel-art.ts';

const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const NOTICES_ART: PanelArt = {
  fileName: 'notices.css',
  bundle: 'habbo-notifications-com.hab',
  icons: [
    { name: 'notice', sheet: 'if_icon_temp_png' },
    { name: 'notice-recycled', sheet: 'if_icon_recycler_png' },
    { name: 'notice-earnings', sheet: 'if_icon_earning_png' },
    { name: 'notice-diamonds', sheet: 'if_icon_diamond_png' },
    { name: 'notice-daily-tasks', sheet: 'icon_daily_tasks_png' },
    { name: 'notice-stamp', sheet: 'icon_curator_stamp_large_png' },
    { name: 'notice-chest-succeeded', sheet: 'chests_icon_successful' },
    { name: 'notice-chest-rejected', sheet: 'chests_icon_rejected' },
    { name: 'notice-chest-trade', sheet: 'chests_icon_trading_error' },
    { name: 'notice-chest-earnings', sheet: 'chests_icon_chest_capacity_exceeds' },
    { name: 'notice-wired-info', sheet: 'icon_wired_notification_png' },
    { name: 'notice-wired-refused', sheet: 'icon_wired_error_png' },
    { name: 'notice-track-free', bundle: WINDOW_BUNDLE, sheet: 'reward_track_free_track' },
    { name: 'notice-track-premium', bundle: WINDOW_BUNDLE, sheet: 'reward_track_premium_track' },
    {
      name: 'notice-wired',
      bundle: WINDOW_BUNDLE,
      sheet: 'illumina_wired_bg_right',
      opacity: 0.3,
    },
  ],
};
