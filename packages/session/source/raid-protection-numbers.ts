import type { RaidAction, RaidSaveAnswer, RaidSensitivity } from '@volt/world';

export const RAID_SENSITIVITIES: readonly RaidSensitivity[] = ['low', 'medium', 'high'];
export const RAID_ACTIONS: readonly RaidAction[] = ['kick', 'ban'];
export const RAID_SAVE_ANSWERS: readonly RaidSaveAnswer[] = [
  'saved',
  'disabled',
  'roomGone',
  'forbidden',
  'invalid',
  'unconfirmed',
  'failed',
];
