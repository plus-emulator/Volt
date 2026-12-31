import { check, checks } from '../wired-fields/plain-fields.tsx';
import { enabledWhen } from '../wired-fields/section.tsx';
import { amount } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { compareSigns, referTo } from './shared-choices.ts';

const MODE_AT = 1;

export const MATCHED_VALUE = referTo({
  holderAt: 4,
  furniture: 0,
  player: 0,
  slot: 1,
  need: 'hasValue',
  optionAt: MODE_AT,
  firstOption: 1,
  highAt: 2,
  numberAt: 3,
  sameHolderAt: 5,
});

export const matchedValue: readonly WiredField[] = [
  checks('wiredfurni.params.choose_type', [
    check(MODE_AT, 'wiredfurni.params.variables.value_settings.select_by_value', { isChosen: (value) => value > 0 }),
  ]),
  enabledWhen((form) => form.readNumber(MODE_AT) > 0, [compareSigns(0), amount(MATCHED_VALUE)]),
];
