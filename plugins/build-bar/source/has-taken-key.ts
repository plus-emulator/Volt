import type { BarPanelChoice } from './bar-panel-choice.ts';
import type { BuildProfiles } from './build-profiles.ts';
import type { SlotHolder } from './slot-holder.ts';

interface KeyTakers {
  readonly profiles: BuildProfiles;
  readonly holder: SlotHolder;
  readonly panels: BarPanelChoice;
}

const SLOT_KEY = /^Digit([1-9])$/;
const PROFILE_STEPS: Readonly<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1 };

const hasOnlyAlt = ({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent): boolean =>
  altKey && !ctrlKey && !metaKey && !shiftKey;

const hasClosedPanel = ({ key }: KeyboardEvent, { close, shown }: BarPanelChoice): boolean => {
  if (key !== 'Escape' || !shown()) return false;
  close();
  return true;
};

export const hasTakenKey = (event: KeyboardEvent, { holder, panels, profiles }: KeyTakers): boolean => {
  if (hasClosedPanel(event, panels)) return true;
  if (!hasOnlyAlt(event)) return false;
  const slotNumber = SLOT_KEY.exec(event.code)?.[1];
  const profileStep = PROFILE_STEPS[event.code];
  if (slotNumber && !event.repeat) holder.press(Number(slotNumber) - 1);
  if (profileStep) profiles.step(profileStep);
  return slotNumber !== undefined || profileStep !== undefined;
};
