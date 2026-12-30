import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { SettingsDraft, SettingsField } from './settings-page-props.ts';

export interface SettingsProblem {
  readonly field: SettingsField;
  readonly key: WindowTextKey;
}

const LEAST_SECONDS_TO_SLEEP = 30;
const MOST_SECONDS_TO_SLEEP = 3600;
const LEAST_SECONDS_TO_KICK = 60;
const MOST_SECONDS_TO_KICK = 36_000;
const LEAST_SECONDS_ASLEEP = 30;

export const SLEEP_PROBLEM: SettingsProblem = {
  field: 'secondsToSleep',
  key: 'navigator.roomsettings.idle_sleep_timeout.invalid',
};
export const IDLE_KICK_PROBLEM: SettingsProblem = {
  field: 'secondsToIdleKick',
  key: 'navigator.roomsettings.idle_autokick_timeout.invalid',
};

const isBetween = (seconds: number, least: number, most: number): boolean => seconds >= least && seconds <= most;

const findPasswordProblem = ({ password, passwordAgain }: SettingsDraft): SettingsProblem | undefined => {
  if (password !== passwordAgain) return { field: 'passwordAgain', key: 'navigator.roomsettings.invalidconfirm' };
  if (password === '') return { field: 'password', key: 'navigator.roomsettings.passwordismandatory' };
  return undefined;
};

export const findTimeProblem = (draft: SettingsDraft): SettingsProblem | undefined => {
  const { canFallAsleep, hasIdleKick, secondsToIdleKick, secondsToSleep } = draft;
  if (canFallAsleep && !isBetween(secondsToSleep, LEAST_SECONDS_TO_SLEEP, MOST_SECONDS_TO_SLEEP)) return SLEEP_PROBLEM;
  if (!hasIdleKick) return undefined;
  if (!isBetween(secondsToIdleKick, LEAST_SECONDS_TO_KICK, MOST_SECONDS_TO_KICK)) return IDLE_KICK_PROBLEM;
  if (!canFallAsleep || secondsToIdleKick >= secondsToSleep + LEAST_SECONDS_ASLEEP) return undefined;
  return { ...IDLE_KICK_PROBLEM, key: 'navigator.roomsettings.idle_autokick_timeout.offset.invalid' };
};

export const findSettingsProblem = (draft: SettingsDraft, isClubMember: boolean): SettingsProblem | undefined => {
  if (draft.name.trim() === '') return { field: 'name', key: 'navigator.roomsettings.roomnameismandatory' };
  const passwordProblem = draft.access === 'password' ? findPasswordProblem(draft) : undefined;
  return passwordProblem ?? (isClubMember ? findTimeProblem(draft) : undefined);
};
