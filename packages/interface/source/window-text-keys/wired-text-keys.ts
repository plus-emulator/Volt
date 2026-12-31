import { WIRED_MENU_TEXT_KEYS } from './wired-menu-text-keys.ts';

export const WIRED_TEXT_KEYS = [...WIRED_MENU_TEXT_KEYS] as const;

export type WiredTextKey = (typeof WIRED_TEXT_KEYS)[number];
