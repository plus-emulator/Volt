import { AVATAR_TEXT_KEYS } from './avatar-text-keys.ts';
import { FRIEND_TEXT_KEYS } from './friend-text-keys.ts';
import { GROUP_TEXT_KEYS } from './group-text-keys.ts';
import { PROFILE_TEXT_KEYS } from './profile-text-keys.ts';

const SHARED_TEXT_KEYS = [
  'generic.back',
  'generic.cancel',
  'generic.level',
  'generic.loading',
  'generic.ok',
  'generic.search',
] as const;

export const WINDOW_TEXT_KEYS = [
  ...AVATAR_TEXT_KEYS,
  ...FRIEND_TEXT_KEYS,
  ...GROUP_TEXT_KEYS,
  ...PROFILE_TEXT_KEYS,
  ...SHARED_TEXT_KEYS,
] as const;

export type WindowTextKey = (typeof WINDOW_TEXT_KEYS)[number];
