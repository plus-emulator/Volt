import { EARNING_SHEETS } from '../sheet-names.ts';
import type { PanelArt } from './panel-art.ts';

const RANKING_EMBLEMS = ['', '_uncommon', '_rare', '_very_rare', '_mythical', '_legendary', '_unique'];

export const PROGRESS_ART: PanelArt = {
  fileName: 'progress.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'reward-tracks', sheet: 'reward_track_point_large' },
    { name: 'calendar', sheet: 'vault_icon_calendar' },
    ...RANKING_EMBLEMS.map((rarity) => ({ name: `ranking${rarity}`, sheet: `badge_rarity_badges_emblem${rarity}` })),
    ...RANKING_EMBLEMS.slice(1).map((rarity) => ({
      name: `ranking${rarity}-extended`,
      sheet: `badge_rarity_badges_emblem${rarity}_extended`,
    })),
    { name: 'ranking-achievement', sheet: 'badges_emblem_achievement' },
    { name: 'ranking-achievement-extended', sheet: 'badges_emblem_achievement_extended' },
    { name: 'ranking-opener', sheet: 'badge_leaderboard_dropdown_opener' },
    { name: 'ranking-header', sheet: 'badge_leaderboard_header' },
    { name: 'ranking-row-even', sheet: 'badge_leaderboard_entry_even' },
    { name: 'ranking-row-odd', sheet: 'badge_leaderboard_entry_uneven' },
    { name: 'ranking-row-own', sheet: 'badge_leaderboard_entry_self' },
    { name: 'task-completed', sheet: 'common_icon_task_completed_s' },
    { name: 'achievement-back', sheet: 'icons_back' },
    { name: 'talent-citizenship', sheet: 'talent_citizenship_accomplished' },
    { name: 'talent-check', sheet: 'talent_check_mark_circle' },
    { name: 'talent-locked', sheet: 'talent_locked_achievement' },
    { name: 'talent-club', sheet: 'talent_vip_reward' },
    { name: 'talent-stripe', sheet: 'talent_locked_stripe' },
    { name: 'talent-achieved', sheet: 'talent_achieved_mid' },
    { name: 'talent-unachieved', sheet: 'talent_unachieved_mid' },
    { name: 'talent-unachieved-left', sheet: 'talent_unachieved_left' },
    { name: 'talent-unachieved-right', sheet: 'talent_unachieved_right' },
    { name: 'talent-achieved-divider', sheet: 'talent_achieved_div' },
    { name: 'talent-unachieved-divider', sheet: 'talent_unachieved_div' },
    { name: 'talent-avatar-glow', sheet: 'talent_avatar_glow' },
    { name: 'talent-mask-left', sheet: 'talent_mask_left' },
    { name: 'talent-mask-right', sheet: 'talent_mask_right' },
    { name: 'talent-task-fill', sheet: 'talent_task_progress_fg' },
    { name: 'talent-task-track', sheet: 'talent_task_progress_bg' },
  ],
};

export const PROGRESS_MENU_ART: PanelArt = {
  fileName: 'progress-menu.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'daily-tasks', sheet: 'prog_menu_daily_tasks' },
    { name: 'quests', sheet: 'prog_menu_quests' },
    { name: 'achievements', sheet: 'me_menu_me_achv' },
    { name: 'badge-ranking', sheet: 'prog_menu_leaderboards' },
    { name: 'introduction', sheet: 'prog_menu_introduction' },
  ],
};

const TRACK_SHEETS = [
  'available_icon',
  'checkmark',
  'frank_and_piccolo',
  'frank_tips',
  'free_track',
  'locked_reward',
  'locked_small',
  'not_available_icon',
  'point_large',
  'point_small',
  'premium_track',
  'prizes_background',
  'prizes_background_stars',
  'reward_gift',
  'reward_gift_premium',
  'task_list',
];

const TASK_PICTURES = [
  'buy_from_catalogue',
  'change_figure',
  'change_motto',
  'chat_with_someone',
  'create_room',
  'dance',
  'enter_other_users_room',
  'find_hand_item',
  'follow_friend',
  'friend_furni_locked',
  'give_respect',
  'habboween2026_breed_mnstr',
  'habboween2026_find_frogs',
  'habboween2026_finish_campaign',
  'habboween2026_game1',
  'habboween2026_game2',
  'habboween2026_game3',
  'habboween2026_game4',
  'habboween2026_greenhouse',
  'habboween2026_grow_plants',
  'habboween2026_pet_visit',
  'habboween2026_plant_mnstr',
  'habboween2026_start_campaign',
  'habboween2026_treat_mnstr',
  'move_item',
  'pet_eat',
  'pet_level',
  'pet_respect',
  'place_builders_club_furni',
  'place_item',
  'publish_picture',
  'replenish_respect',
  'request_friend',
  'rotate_item',
  'send_messenger_invite',
  'send_messenger_message',
  'set_relationship_status',
  'swim',
  'switch_item_state',
  'teleport',
  'use_habbicon',
  'wave',
  'wear_badge',
];

export const REWARD_TRACK_ART: PanelArt = {
  fileName: 'reward-track.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    ...TRACK_SHEETS.map((sheet) => ({ name: `track-${sheet.replaceAll('_', '-')}`, sheet: `reward_track_${sheet}` })),
    { name: 'track-back', sheet: 'icons_back' },
    { name: 'track-forward', sheet: 'icons_forward' },
    ...TASK_PICTURES.map((picture) => ({ name: `track-task-${picture}`, sheet: `reward_track_tasks_${picture}` })),
  ],
};

export const CALENDAR_ART: PanelArt = {
  fileName: 'calendar.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'calendar-present', sheet: 'campaign_calendar_day_generic_button' },
    { name: 'calendar-shine', sheet: 'campaign_calendar_day_generic_activated' },
    { name: 'calendar-opened', sheet: 'campaign_calendar_opened' },
    { name: 'calendar-day', sheet: 'campaign_calendar_day_generic_bg' },
    { name: 'calendar-back', sheet: 'icons_back' },
    { name: 'calendar-forward', sheet: 'icons_forward' },
    { name: 'calendar-lock', sheet: 'campaign_calendar_generic_lock' },
  ],
};

export const EARNINGS_ART: PanelArt = {
  fileName: 'earnings.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    ...Object.entries(EARNING_SHEETS).map(([source, sheet]) => ({
      name: `earning-${source}`,
      sheet: `vault_earnings_icon_${sheet}`,
    })),
    { name: 'earned-products', sheet: 'vault_icon_present' },
    { name: 'earned-duckets', sheet: 'habbo_icons_png', region: [160, 16, 22, 22] },
    { name: 'earned-credits', sheet: 'habbo_icons_png', region: [138, 16, 22, 22] },
  ],
};
