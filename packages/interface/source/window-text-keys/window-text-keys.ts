import { AREA_HIDER_TEXT_KEYS } from './area-hider-text-keys.ts';
import { AVATAR_TEXT_KEYS } from './avatar-text-keys.ts';
import { BADGE_DISPLAY_TEXT_KEYS } from './badge-display-text-keys.ts';
import { CALENDAR_TEXT_KEYS } from './calendar-text-keys.ts';
import { CAMERA_TEXT_KEYS } from './camera-text-keys.ts';
import { CHAT_TEXT_KEYS } from './chat-text-keys.ts';
import { CHEST_TEXT_KEYS } from './chest-text-keys.ts';
import { CINEMATIC_TEXT_KEYS } from './cinematic-text-keys.ts';
import { CLOTHES_TEXT_KEYS } from './clothes-text-keys.ts';
import { CLUB_TEXT_KEYS } from './club-text-keys.ts';
import { COMPANION_TEXT_KEYS } from './companion-text-keys.ts';
import { DRAGON_TEXT_KEYS } from './dragon-text-keys.ts';
import { EARNINGS_TEXT_KEYS } from './earnings-text-keys.ts';
import { ENTRY_TEXT_KEYS } from './entry-text-keys.ts';
import { FIGURE_GATE_TEXT_KEYS } from './figure-gate-text-keys.ts';
import { FIRST_VISIT_TEXT_KEYS } from './first-visit-text-keys.ts';
import { FLOOR_EDITOR_TEXT_KEYS } from './floor-editor-text-keys.ts';
import { FORUM_TEXT_KEYS } from './forum-text-keys.ts';
import { FRIEND_TEXT_KEYS } from './friend-text-keys.ts';
import { FURNITURE_CARD_TEXT_KEYS } from './furniture-card-text-keys.ts';
import { FURNITURE_LABEL_TEXT_KEYS } from './furniture-label-text-keys.ts';
import { FURNITURE_TEXT_KEYS } from './furniture-text-keys.ts';
import { GROUP_FORM_TEXT_KEYS } from './group-form-text-keys.ts';
import { GROUP_TEXT_KEYS } from './group-text-keys.ts';
import { HABBICON_TEXT_KEYS } from './habbicon-text-keys.ts';
import { HELP_TEXT_KEYS } from './help-text-keys.ts';
import { GUIDE_TEXT_KEYS } from './guide-text-keys.ts';
import { HOTEL_VIEW_TEXT_KEYS } from './hotel-view-text-keys.ts';
import { INVENTORY_TEXT_KEYS } from './inventory-text-keys.ts';
import { MARKETPLACE_TEXT_KEYS } from './marketplace-text-keys.ts';
import { MARKET_SALE_TEXT_KEYS } from './market-sale-text-keys.ts';
import { MUSIC_TEXT_KEYS } from './music-text-keys.ts';
import { MYSTERY_BOX_TEXT_KEYS } from './mystery-box-text-keys.ts';
import { NAVIGATOR_TEXT_KEYS } from './navigator-text-keys.ts';
import { NEWCOMER_TEXT_KEYS } from './newcomer-text-keys.ts';
import { NOTICE_TEXT_KEYS } from './notice-text-keys.ts';
import { PET_NAME_TEXT_KEYS } from './pet-name-text-keys.ts';
import { PHOTO_TEXT_KEYS } from './photo-text-keys.ts';
import { POLL_TEXT_KEYS } from './poll-text-keys.ts';
import { PROFILE_TEXT_KEYS } from './profile-text-keys.ts';
import { PROGRESS_MENU_TEXT_KEYS } from './progress-menu-text-keys.ts';
import { PROGRESS_TEXT_KEYS } from './progress-text-keys.ts';
import { QUEST_TEXT_KEYS } from './quest-text-keys.ts';
import { QUESTION_TEXT_KEYS } from './question-text-keys.ts';
import { QUIZ_TEXT_KEYS } from './quiz-text-keys.ts';
import { RAID_PROTECTION_TEXT_KEYS } from './raid-protection-text-keys.ts';
import { RARITY_TEXT_KEYS } from './rarity-text-keys.ts';
import { REASON_TEXT_KEYS } from './reason-text-keys.ts';
import { REFUSAL_TEXT_KEYS } from './refusal-text-keys.ts';
import { RENTAL_TEXT_KEYS } from './rental-text-keys.ts';
import { REPORT_TEXT_KEYS } from './report-text-keys.ts';
import { RESOLUTION_TEXT_KEYS } from './resolution-text-keys.ts';
import { ROOM_CHOOSER_TEXT_KEYS } from './room-chooser-text-keys.ts';
import { ROOM_SETTINGS_TEXT_KEYS } from './room-settings-text-keys.ts';
import { ROOM_TEXT_KEYS } from './room-text-keys.ts';
import { SECTION_TITLE_TEXT_KEYS } from './section-title-text-keys.ts';
import { SETTINGS_TEXT_KEYS } from './settings-text-keys.ts';
import { SHARE_ROOM_TEXT_KEYS } from './share-room-text-keys.ts';
import { SHOP_TEXT_KEYS } from './shop-text-keys.ts';
import { SNOWSTORM_TEXT_KEYS } from './snowstorm-text-keys.ts';
import { TREATMENT_TEXT_KEYS } from './treatment-text-keys.ts';
import { VIDEO_TEXT_KEYS } from './video-text-keys.ts';
import { WIRED_REWARD_TEXT_KEYS } from './wired-reward-text-keys.ts';
import { WIRED_SCREEN_TEXT_KEYS } from './wired-screen-text-keys.ts';

const SHARED_TEXT_KEYS = [
  'alert.close.button',
  'cancel',
  'generic.alert.title',
  'generic.back',
  'generic.buy',
  'generic.cancel',
  'generic.close',
  'generic.hccenter',
  'generic.level',
  'generic.loading',
  'generic.no',
  'generic.ok',
  'generic.search',
  'generic.yes',
  'save',
] as const;

export const WINDOW_TEXT_KEYS = [
  ...AREA_HIDER_TEXT_KEYS,
  ...AVATAR_TEXT_KEYS,
  ...BADGE_DISPLAY_TEXT_KEYS,
  ...CALENDAR_TEXT_KEYS,
  ...CAMERA_TEXT_KEYS,
  ...CHAT_TEXT_KEYS,
  ...CHEST_TEXT_KEYS,
  ...CINEMATIC_TEXT_KEYS,
  ...CLOTHES_TEXT_KEYS,
  ...CLUB_TEXT_KEYS,
  ...COMPANION_TEXT_KEYS,
  ...DRAGON_TEXT_KEYS,
  ...EARNINGS_TEXT_KEYS,
  ...ENTRY_TEXT_KEYS,
  ...FIGURE_GATE_TEXT_KEYS,
  ...FIRST_VISIT_TEXT_KEYS,
  ...FLOOR_EDITOR_TEXT_KEYS,
  ...FORUM_TEXT_KEYS,
  ...FRIEND_TEXT_KEYS,
  ...FURNITURE_CARD_TEXT_KEYS,
  ...FURNITURE_LABEL_TEXT_KEYS,
  ...FURNITURE_TEXT_KEYS,
  ...GROUP_FORM_TEXT_KEYS,
  ...GROUP_TEXT_KEYS,
  ...HABBICON_TEXT_KEYS,
  ...HELP_TEXT_KEYS,
  ...GUIDE_TEXT_KEYS,
  ...HOTEL_VIEW_TEXT_KEYS,
  ...INVENTORY_TEXT_KEYS,
  ...MARKETPLACE_TEXT_KEYS,
  ...MARKET_SALE_TEXT_KEYS,
  ...MUSIC_TEXT_KEYS,
  ...MYSTERY_BOX_TEXT_KEYS,
  ...NAVIGATOR_TEXT_KEYS,
  ...NEWCOMER_TEXT_KEYS,
  ...NOTICE_TEXT_KEYS,
  ...PET_NAME_TEXT_KEYS,
  ...PHOTO_TEXT_KEYS,
  ...POLL_TEXT_KEYS,
  ...PROFILE_TEXT_KEYS,
  ...PROGRESS_MENU_TEXT_KEYS,
  ...PROGRESS_TEXT_KEYS,
  ...QUESTION_TEXT_KEYS,
  ...QUEST_TEXT_KEYS,
  ...QUIZ_TEXT_KEYS,
  ...RAID_PROTECTION_TEXT_KEYS,
  ...RARITY_TEXT_KEYS,
  ...REASON_TEXT_KEYS,
  ...REFUSAL_TEXT_KEYS,
  ...RENTAL_TEXT_KEYS,
  ...REPORT_TEXT_KEYS,
  ...RESOLUTION_TEXT_KEYS,
  ...ROOM_CHOOSER_TEXT_KEYS,
  ...ROOM_SETTINGS_TEXT_KEYS,
  ...ROOM_TEXT_KEYS,
  ...SECTION_TITLE_TEXT_KEYS,
  ...SETTINGS_TEXT_KEYS,
  ...SHARED_TEXT_KEYS,
  ...SHARE_ROOM_TEXT_KEYS,
  ...SHOP_TEXT_KEYS,
  ...SNOWSTORM_TEXT_KEYS,
  ...TREATMENT_TEXT_KEYS,
  ...VIDEO_TEXT_KEYS,
  ...WIRED_REWARD_TEXT_KEYS,
  ...WIRED_SCREEN_TEXT_KEYS,
] as const;

type TrackTitleKey = `widget.progmenu.rewardtrack.${string}`;

export type WindowTextKey = (typeof WINDOW_TEXT_KEYS)[number] | TrackTitleKey;
