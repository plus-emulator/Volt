import type { BuildProfiles } from './build-profiles.ts';
import type { SlotHolder } from './slot-holder.ts';

const SLOT_KEY = /^Digit([1-9])$/;
const PROFILE_STEPS: Readonly<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1 };

const hasOnlyAlt = ({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent): boolean =>
  altKey && !ctrlKey && !metaKey && !shiftKey;

export const hasTakenKey = (event: KeyboardEvent, { step }: BuildProfiles, { press }: SlotHolder): boolean => {
  if (!hasOnlyAlt(event)) return false;
  const slotNumber = SLOT_KEY.exec(event.code)?.[1];
  const profileStep = PROFILE_STEPS[event.code];
  if (slotNumber && !event.repeat) press(Number(slotNumber) - 1);
  if (profileStep) step(profileStep);
  return slotNumber !== undefined || profileStep !== undefined;
};
