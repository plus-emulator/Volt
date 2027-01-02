import type { PanelName } from './panel-names.ts';

export type Landmark =
  | PanelName
  | 'chat'
  | 'credits'
  | 'diamonds'
  | 'duckets'
  | 'find-friends'
  | 'forums'
  | 'help'
  | 'home-room'
  | 'hotel-view'
  | 'logout'
  | 'me'
  | 'next-room'
  | 'own-rooms'
  | 'praise'
  | 'previous-room'
  | 'profile'
  | 'visited-rooms';

const LANDMARKS_BY_NAME: ReadonlyMap<string, Landmark> = new Map([
  ['FRIENDS_BAR_ALL_FRIENDS', 'friends'],
  ['FRIENDS_BAR_FIND_FRIENDS', 'find-friends'],
  ['BOTTOM_BAR_BUILDERS_CLUB', 'warehouse'],
  ['BOTTOM_BAR_HOME', 'home-room'],
  ['BOTTOM_BAR_RECEPTION', 'hotel-view'],
  ['BOTTOM_BAR_NAVIGATOR', 'navigator'],
  ['BOTTOM_BAR_CATALOGUE', 'catalogue'],
  ['BOTTOM_BAR_INVENTORY', 'inventory'],
  ['BOTTOM_BAR_MEMENU', 'me'],
  ['BOTTOM_BAR_QUESTS', 'progress'],
  ['MEMENU_ACHIEVEMENTS', 'progress'],
  ['MEMENU_CLOTHES', 'figure'],
  ['MEMENU_FORUMS', 'forums'],
  ['MEMENU_GUIDE', 'guide-tool'],
  ['MEMENU_TALENTS', 'talents'],
  ['MEMENU_PROFILE', 'profile'],
  ['MEMENU_ROOMS', 'own-rooms'],
  ['CHAT_INPUT', 'chat'],
  ['HC_JOIN_BUTTON', 'club'],
  ['HELP_BUTTON', 'help'],
  ['SETTINGS_BUTTON', 'settings'],
  ['CREDITS_BUTTON', 'credits'],
  ['DUCKETS_BUTTON', 'duckets'],
  ['DIAMONDS_BUTTON', 'diamonds'],
  ['LOGOUT_BUTTON', 'logout'],
  ['ROOM_HISTORY_BACK_BUTTON', 'previous-room'],
  ['ROOM_HISTORY_FORWARD_BUTTON', 'next-room'],
  ['ROOM_HISTORY_BUTTON', 'visited-rooms'],
  ['CHAT_HISTORY_BUTTON', 'past-chat'],
  ['LIKE_ROOM_BUTTON', 'praise'],
  ['CAMERA_BUTTON', 'camera'],
  ['NAVIGATOR', 'navigator'],
  ['MEMENU', 'me'],
  ['INVENTORY', 'inventory'],
  ['CATALOGUE', 'catalogue'],
  ['CATALOG', 'catalogue'],
  ['NUX_CHAT_REMINDER', 'chat'],
  ['CREDIT_COUNT', 'credits'],
]);

export const findLandmark = (name: string): Landmark | undefined => LANDMARKS_BY_NAME.get(name.toUpperCase());

const isShown = (mark: HTMLElement): boolean => mark.checkVisibility();

const findFoldButton = (mark: HTMLElement): HTMLElement | undefined =>
  mark.closest('[hidden]')?.parentElement?.querySelector('button') ?? undefined;

const openMenuAround = (mark: HTMLElement | undefined): void => {
  const menu = mark?.closest<HTMLElement>('[popover]');
  if (menu && !menu.matches(':popover-open')) menu.showPopover();
};

export const locateLandmark = (landmark: Landmark): HTMLElement | undefined => {
  const marks = [...document.querySelectorAll<HTMLElement>(`[data-landmark="${landmark}"]`)];
  if (!marks.some(isShown)) openMenuAround(marks[0]);
  return marks.find(isShown) ?? marks.map(findFoldButton).find((button) => button !== undefined && isShown(button));
};
