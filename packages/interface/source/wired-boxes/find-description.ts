import { ownWords } from '../wired-fields/field-text.ts';
import type { WiredBox, WiredCategory } from '@volt/world';
import { warning } from '../wired-fields/note.tsx';
import { ADDON_BOXES } from './addon-boxes.ts';
import { BOT_ACTION_BOXES } from './bot-action-boxes.ts';
import { MESSAGE_ACTION_BOXES } from './message-action-boxes.ts';
import { SCENE_ACTION_BOXES } from './scene-action-boxes.ts';
import { VARIABLE_CONDITION_BOXES } from './variable-condition-boxes.ts';
import { CAMERA_ACTION_BOXES } from './camera-action-boxes.ts';
import { CONDITION_BOXES } from './condition-boxes.ts';
import { FURNITURE_ACTION_BOXES } from './furniture-action-boxes.ts';
import { LOOK_ACTION_BOXES } from './look-action-boxes.ts';
import { PLAYER_ACTION_BOXES } from './player-action-boxes.ts';
import { ROOM_ADDON_BOXES } from './room-addon-boxes.ts';
import { SELECTOR_BOXES } from './selector-boxes.ts';
import { TRIGGER_BOXES } from './trigger-boxes.ts';
import { VARIABLE_ACTION_BOXES } from './variable-action-boxes.ts';
import { VARIABLE_ADDON_BOXES } from './variable-addon-boxes.ts';
import { VARIABLE_BOXES } from './variable-boxes.ts';
import { describe, type WiredDescription, type WiredDescriptions } from './wired-description.ts';

const DESCRIPTIONS: Readonly<Record<WiredCategory, WiredDescriptions>> = {
  trigger: TRIGGER_BOXES,
  action: {
    ...FURNITURE_ACTION_BOXES,
    ...PLAYER_ACTION_BOXES,
    ...VARIABLE_ACTION_BOXES,
    ...BOT_ACTION_BOXES,
    ...MESSAGE_ACTION_BOXES,
    ...CAMERA_ACTION_BOXES,
    ...SCENE_ACTION_BOXES,
    ...LOOK_ACTION_BOXES,
  },
  condition: { ...CONDITION_BOXES, ...VARIABLE_CONDITION_BOXES },
  selector: SELECTOR_BOXES,
  addon: { ...ADDON_BOXES, ...VARIABLE_ADDON_BOXES, ...ROOM_ADDON_BOXES },
  variable: VARIABLE_BOXES,
};

const UNKNOWN_BOX = describe(
  warning(ownWords('This box is newer than this version of the hotel. You cannot change it here.')),
);

export const findDescription = ({ category, code }: Pick<WiredBox, 'category' | 'code'>): WiredDescription =>
  DESCRIPTIONS[category][code] ?? UNKNOWN_BOX;
