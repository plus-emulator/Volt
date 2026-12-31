import { WIRED_ACTION_TEXT_KEYS } from './wired-action-text-keys.ts';
import { WIRED_ADDON_TEXT_KEYS } from './wired-addon-text-keys.ts';
import { WIRED_CONTRACT_TEXT_KEYS } from './wired-contract-text-keys.ts';
import { WIRED_EDITOR_TEXT_KEYS } from './wired-editor-text-keys.ts';
import { WIRED_LINK_TEXT_KEYS } from './wired-link-text-keys.ts';
import { WIRED_MENU_TEXT_KEYS } from './wired-menu-text-keys.ts';
import { WIRED_PICTURE_TEXT_KEYS } from './wired-picture-text-keys.ts';
import { WIRED_RANKING_TEXT_KEYS } from './wired-ranking-text-keys.ts';
import { WIRED_REFUSAL_TEXT_KEYS } from './wired-refusal-text-keys.ts';
import { WIRED_RULE_TEXT_KEYS } from './wired-rule-text-keys.ts';
import { WIRED_SCENE_TEXT_KEYS } from './wired-scene-text-keys.ts';
import { WIRED_SHARED_BOX_TEXT_KEYS } from './wired-shared-box-text-keys.ts';
import { WIRED_TRANSACTION_TEXT_KEYS } from './wired-transaction-text-keys.ts';

export const WIRED_TEXT_KEYS = [
  ...WIRED_ACTION_TEXT_KEYS,
  ...WIRED_ADDON_TEXT_KEYS,
  ...WIRED_CONTRACT_TEXT_KEYS,
  ...WIRED_EDITOR_TEXT_KEYS,
  ...WIRED_LINK_TEXT_KEYS,
  ...WIRED_MENU_TEXT_KEYS,
  ...WIRED_PICTURE_TEXT_KEYS,
  ...WIRED_RANKING_TEXT_KEYS,
  ...WIRED_REFUSAL_TEXT_KEYS,
  ...WIRED_RULE_TEXT_KEYS,
  ...WIRED_SCENE_TEXT_KEYS,
  ...WIRED_SHARED_BOX_TEXT_KEYS,
  ...WIRED_TRANSACTION_TEXT_KEYS,
] as const;

export type WiredTextKey = (typeof WIRED_TEXT_KEYS)[number];
