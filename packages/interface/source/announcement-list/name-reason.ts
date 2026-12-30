import { REASON_TEXT_KEYS } from '../window-text-keys/reason-text-keys.ts';
import type { Wording } from '../window-texts.tsx';

export const UNKNOWN_REASON = 'The hotel refused this.';

export const nameReason = (wantedKey: string, values: Readonly<Record<string, string>> = {}): Wording => {
  const key = REASON_TEXT_KEYS.find((listed) => listed === wantedKey);
  return key ? { key, values } : UNKNOWN_REASON;
};
