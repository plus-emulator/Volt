import { CLOTHES_EDITOR_ART } from './clothes-editor-art.ts';
import { EARNING_SHEETS, GARMENT_TABS } from './sheet-names.ts';
import type { SkinIcon, SkinTint } from './skin-parts.ts';

export interface PanelArt {
  readonly fileName: string;
  readonly bundle: string;
  readonly icons: readonly SkinIcon[];
}

const WIRED_CATEGORIES = ['trigger', 'action', 'condition', 'selector', 'addon', 'variable'];
const WIRED_MOVES = ['0', '1', '2', '3', '4', '5', '6', '7', 'diag', 'vrt', 'rnd'];
const WIRED_TURNS = ['cw', 'ccw'];
const WHOLE_PICTURE = Number.POSITIVE_INFINITY;
const ACCEPT_GREEN: SkinTint = { color: [0x00, 0xbb, 0x00], rows: WHOLE_PICTURE };
const REFUSE_RED: SkinTint = { color: [0xff, 0x00, 0x00], rows: WHOLE_PICTURE };
const TROPHY_METALS = ['gold', 'silver', 'bronze'];
const FRIEND_SHEETS = 'room_invite open_homepage remove_friend follow_friend start_chat ask_for_friend search';
const PET_GAUGES = ['happiness', 'experience', 'energy', 'wellbeing'];
const SKILL_LEVELS = [0, 1, 2, 3, 4];
const WINDOW_BUNDLE = 'habbo-window-manager-com.hab';

export const PANEL_ART: readonly PanelArt[] = [
  {
    fileName: 'wired.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      ...WIRED_CATEGORIES.map((category) => ({
        name: `wired-${category}`,
        sheet: `wired_type_icons_icon_${category}`,
      })),
      ...WIRED_MOVES.map((move) => ({ name: `move-${move}`, sheet: `wired_styles_volter_move_${move}` })),
      ...WIRED_TURNS.map((turn) => ({ name: `turn-${turn}`, sheet: `wired_styles_illumina_rotate_${turn}` })),
      { name: 'wired-banner-left', sheet: 'illumina_wired_bg_left' },
      { name: 'wired-banner-right', sheet: 'illumina_wired_bg_right' },
    ],
  },
  {
    fileName: 'forums.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'thread-locked', sheet: 'forum_forum_locked' },
      { name: 'thread-pinned', sheet: 'forum_forum_pinned' },
      { name: 'message-hide', sheet: 'forum_forum_hide' },
      { name: 'message-restore', sheet: 'forum_forum_unhide' },
      { name: 'message-report', sheet: 'forum_forum_report' },
      { name: 'message-quote', sheet: 'forum_reply' },
    ],
  },
  {
    fileName: 'floor-editor.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'brush-draw', sheet: 'floor_plan_editor_add_tile' },
      { name: 'brush-erase', sheet: 'floor_plan_editor_remove_tile' },
      { name: 'brush-raise', sheet: 'floor_plan_editor_raise_tile' },
      { name: 'brush-lower', sheet: 'floor_plan_editor_sink_tile' },
      { name: 'brush-door', sheet: 'floor_plan_editor_enter_tile' },
    ],
  },
  {
    fileName: 'hotel-view.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'bar-start', sheet: 'achievement_ach_progressbar1' },
      { name: 'bar-middle', sheet: 'achievement_ach_progressbar2' },
      { name: 'bar-end', sheet: 'achievement_ach_progressbar3' },
      { name: 'bar-fill', sheet: 'achievement_ach_progressbar4' },
      { name: 'bar-fill-end', sheet: 'achievement_ach_progressbar5' },
    ],
  },
  {
    fileName: 'camera.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'camera-body', sheet: 'camera_cam_bg' },
      { name: 'viewfinder', sheet: 'camera_viewfinder' },
      { name: 'shutter', sheet: 'camera_camera_btn' },
      { name: 'shutter-hovered', sheet: 'camera_cam_btn_hi' },
      { name: 'shutter-pressed', sheet: 'camera_camera_btn_down' },
      { name: 'effect-locked', sheet: 'camera_locked' },
    ],
  },
  {
    fileName: 'furniture.css',
    bundle: 'habbo-room-ui-com.hab',
    icons: [
      ...TROPHY_METALS.flatMap((metal): readonly SkinIcon[] => [
        { name: `plaque-${metal}`, sheet: `trophy_bg_${metal}` },
        { name: `plaque-${metal}-close`, sheet: `trophy_bg_${metal}`, region: [319, 5, 15, 16] },
      ]),
      { name: 'note-paper', sheet: 'stickie_blanco' },
      { name: 'note-paper-close', sheet: 'stickie_close' },
      { name: 'note-paper-bin', sheet: 'stickie_remove' },
      { name: 'mannequin-backdrop', sheet: 'mannequin_preview_bg_png' },
      { name: 'name-pen', sheet: 'small_pen' },
      { name: 'light-switched-off', sheet: 'dimmer_info' },
      { name: 'gift-card', sheet: 'giftcard_blank' },
      { name: 'gift-star', sheet: 'gift_icon_background' },
    ],
  },
  {
    fileName: 'signs.css',
    bundle: 'habbo-room-ui-com.hab',
    icons: [
      { name: 'sign-11', sheet: 'sign_icon_heart' },
      { name: 'sign-12', sheet: 'sign_icon_skull' },
      ...[13, 14, 15, 16, 17].map((sign) => ({ name: `sign-${sign}`, sheet: `sign_icon_${sign}` })),
    ],
  },
  {
    fileName: 'clothes.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: Object.entries(GARMENT_TABS).map(([type, tab]) => ({
      name: `garment-${type}`,
      sheet: `avatar_editor_tabs_${tab}`,
    })),
  },
  {
    fileName: 'people.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'profile-rooms', sheet: 'extended_profile_rooms' },
      { name: 'profile-badges', sheet: 'badge_rarity_badges_emblem' },
      { name: 'profile-level', sheet: 'extended_profile_icon_level' },
      { name: 'conversation-caution', sheet: 'messenger_caution' },
      { name: 'profile-favourite', sheet: 'extended_profile_make_favourite' },
      { name: 'profile-favourite-chosen', sheet: 'extended_profile_clear_favourite' },
      { name: 'profile-group-rooms', sheet: 'newnavigator_group_base_icon' },
      { name: 'group-list-owned', sheet: 'newnavigator_icon_group_owner' },
      { name: 'group-list-administered', sheet: 'newnavigator_icon_group_admin' },
    ],
  },
  {
    fileName: 'groups.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'group-list-popular', sheet: 'group_groups_trending_icon' },
      { name: 'group-list-newest', sheet: 'group_groups_new_icon' },
      { name: 'group-list-joined', sheet: 'group_groups_small_icon' },
      { name: 'group-list-invitations', sheet: 'group_groups_invites_icon' },
      { name: 'group-list-forums', sheet: 'forum_forum_small_icon' },
      { name: 'group-list-founding', sheet: 'wired_add' },
      { name: 'group-settings', sheet: 'group_groups_settings_icon' },
      { name: 'group-list-pattern', sheet: 'group_groups_header_pattern' },
      { name: 'group-page-pattern', sheet: 'group_groups_details_header_pattern' },
    ],
  },
  {
    fileName: 'help.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'help-duck', sheet: 'help_help_duck' },
      { name: 'help-link', sheet: 'icons_link_icon' },
    ],
  },
  {
    fileName: 'alert.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [{ name: 'alert-frank', sheet: 'illumina_alert_illustrations_frank_neutral_png' }],
  },
  {
    fileName: 'staff.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'staff-reports', sheet: 'tools_file_icon' },
      { name: 'staff-room', sheet: 'roomtools_history_open_icon' },
    ],
  },
  {
    fileName: 'inventory.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [{ name: 'inventory-empty', sheet: 'inventory_inventory_empty' }],
  },
  {
    fileName: 'furniture-warnings.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [{ name: 'gift-warning', sheet: 'dialog_icons_warning' }],
  },
  {
    fileName: 'crafting.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [{ name: 'craft-backdrop', sheet: 'craft_craft_bg' }],
  },
  {
    fileName: 'companions.css',
    bundle: 'habbo-room-ui-com.hab',
    icons: [
      ...PET_GAUGES.map((gauge) => ({ name: `pet-${gauge}`, sheet: `icon_pet_${gauge}` })),
      ...SKILL_LEVELS.map((level) => ({ name: `skill-level-${level}`, sheet: `pet_skill_level_${level}` })),
      { name: 'scratch', sheet: 'icon_petrespect' },
      { name: 'rarity-plate', bundle: WINDOW_BUNDLE, sheet: 'rarity_item_rarity_preview_bg' },
      { name: 'clock-cell', bundle: WINDOW_BUNDLE, sheet: 'illumina_light_clock_background_png' },
      { name: 'bot-circuit', bundle: WINDOW_BUNDLE, sheet: 'infostand_bot_info_bg' },
    ],
  },
  {
    fileName: 'doorbell.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'visitor-accept', sheet: 'habbo_icons_png', region: [65, 0, 16, 13], tint: ACCEPT_GREEN },
      { name: 'visitor-refuse', sheet: 'habbo_icons_png', region: [82, 0, 13, 13], tint: REFUSE_RED },
    ],
  },
  {
    fileName: 'polls.css',
    bundle: 'habbo-window-manager-com.hab',
    icons: [
      { name: 'poll-offer', sheet: 'poll_poll_prompt_frank' },
      { name: 'poll-question', sheet: 'poll_poll_prompt_question' },
      { name: 'poll-pen', sheet: 'common_small_pen' },
      { name: 'vote-yes', sheet: 'word_quiz_thum_up_big' },
      { name: 'vote-no', sheet: 'word_quiz_thum_down_big' },
      { name: 'vote-mark-yes', sheet: 'word_quiz_thum_up' },
      { name: 'vote-mark-no', sheet: 'word_quiz_thum_down' },
    ],
  },
  {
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
  },
  {
    fileName: 'friends.css',
    bundle: 'habbo-friend-list-com.hab',
    icons: FRIEND_SHEETS.split(' ').map((sheet) => ({
      name: `friend-${sheet.replaceAll('_', '-')}`,
      sheet: `${sheet}_png`,
    })),
  },
  CLOTHES_EDITOR_ART,
  {
    fileName: 'club-center.css',
    bundle: WINDOW_BUNDLE,
    icons: [
      { name: 'club-cover', sheet: 'hc_center_hc_center_cover' },
      { name: 'club-illustration', sheet: 'hc_center_hc_center_illustration' },
      { name: 'club-note', sheet: 'hc_center_hc_postit_bg' },
      { name: 'club-timer', sheet: 'hc_center_hc_center_timer' },
      { name: 'club-credits', sheet: 'hc_center_hc_center_icon_credits' },
    ],
  },
  {
    fileName: 'mystery-keys.css',
    bundle: WINDOW_BUNDLE,
    icons: ['box_base', 'box_overlay', 'key_base', 'key_overlay', 'box_small', 'key_small', 'tracker_border'].map(
      (part) => ({ name: `mystery-${part.replace('_', '-')}`, sheet: `mysterybox_${part}` }),
    ),
  },
];
