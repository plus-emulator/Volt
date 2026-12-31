import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import type { WiredForm } from './wired-form.ts';

interface Danger {
  readonly title: WiredTextKey;
  readonly body: WiredTextKey;
}

const PERMANENT = new Set([10, 11]);
const USER_VARIABLE_BOX = 1;

const SELECTS_EVERYTHING: Danger = {
  title: 'wiredfurni.danger.1.change.confirm.title',
  body: 'wiredfurni.danger.1.change.confirm.body',
};
const FORGETS_VALUES: Danger = {
  title: 'wiredfurni.variables.availability_change.title',
  body: 'wiredfurni.variables.availability_change.body',
};

const isPermanent = ([availability = 0]: readonly number[]): boolean => PERMANENT.has(availability);

export const findDanger = ({ box, settings }: WiredForm): Danger | undefined => {
  const { isFilter, isInverted, numbers } = settings();
  if (box.category === 'selector') return isInverted && !isFilter ? SELECTS_EVERYTHING : undefined;
  if (box.category !== 'variable' || box.code !== USER_VARIABLE_BOX) return undefined;
  return isPermanent(box.settings.numbers) && !isPermanent(numbers) ? FORGETS_VALUES : undefined;
};
