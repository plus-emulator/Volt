import { EARNING_SHEETS } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

export const PROGRESS_ART: PanelArt = {
  fileName: 'progress.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'achievements', sheet: 'me_menu_me_achv' },
    { name: 'quests', sheet: 'prog_menu_quests' },
    { name: 'daily-tasks', sheet: 'prog_menu_daily_tasks' },
    { name: 'reward-tracks', sheet: 'reward_track_point_large' },
    { name: 'talents', sheet: 'me_menu_me_talents' },
    { name: 'calendar', sheet: 'vault_icon_calendar' },
    { name: 'badge-ranking', sheet: 'prog_menu_leaderboards' },
    ...Object.entries(EARNING_SHEETS).map(([source, sheet]) => ({
      name: `earning-${source}`,
      sheet: `vault_earnings_icon_${sheet}`,
    })),
  ],
};
