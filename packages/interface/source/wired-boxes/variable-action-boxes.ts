import type { AmountRow } from '../wired-fields/amount-row.ts';
import { usage } from '../wired-fields/note.tsx';
import { namedNumber } from '../wired-fields/number-fields.tsx';
import { check, checks, menu, radioRows, radios, select, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section } from '../wired-fields/section.tsx';
import { longTextBox } from '../wired-fields/text-fields.tsx';
import { amount, variableOf } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { hasAmount, OPERATIONS } from './operations.ts';
import { EVERY_HOLDER, referTo, RUN_HOLDERS } from './shared-choices.ts';
import { describeWith, type WiredDescription, type WiredDescriptions } from './wired-description.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';

const LONGEST_REWARD_TEXT = 200;
const MOST_REPEATS = 500;
const TIMEOUT = { least: 30, most: 3600 };
const CURRENCIES = titled([11, 13], (choice) => `wiredfurni.params.earnings_category.${choice}`);

const target = {
  title: 'wiredfurni.params.sources.merged.title.variables_destination',
  holderAt: 0,
  furniture: 0,
  player: 0,
  slot: 0,
} as const;

const value = (row: Pick<AmountRow, 'highAt' | 'numberAt' | 'optionAt' | 'isUsed'>): AmountRow =>
  referTo({ holderAt: 5, furniture: 1, player: 1, slot: 1, need: 'hasValue', sameHolderAt: 6, ...row });

const given = { ...target, holders: RUN_HOLDERS, need: 'canBeGiven' } as const;
const changed = { ...target, holders: EVERY_HOLDER, need: 'canBeWritten' } as const;
const startValue = value({ optionAt: 4, highAt: 1, numberAt: 2 });
const operand = value({ optionAt: 2, highAt: 3, numberAt: 4 });

const givenAmount = referTo({
  optionAt: 2,
  numberAt: 1,
  holderAt: 3,
  slot: 0,
  furniture: 1,
  player: 1,
  need: 'hasValue',
  least: 1,
});

const giveFromChest = (choice: WiredField): WiredDescription =>
  describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.chests'),
        playerRow(0, 'wiredfurni.params.sources.users.title.reward_user'),
        givenAmount,
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    radios(
      'wiredfurni.params.rewarding_mode',
      0,
      titled([0, 1], (mode) => `wiredfurni.params.rewarding_mode.${mode}`),
    ),
    enabledWhen((form) => form.readNumber(0) === 0, [amount(givenAmount, 'wiredfurni.params.amount_to_give')]),
    choice,
    section('wiredfurni.reward_contract.reward_popup', [
      longTextBox('wiredfurni.reward_contract.reward_popup.text', {
        longest: LONGEST_REWARD_TEXT,
        height: 45,
        hint: 'wiredfurni.reward_contract.reward_popup.text.tooltip',
      }),
      check(4, 'wiredfurni.reward_contract.reward_popup.show_by_default'),
    ]),
  );

const repeats = referTo({
  optionAt: 2,
  numberAt: 1,
  holderAt: 3,
  slot: 0,
  furniture: 2,
  player: 1,
  need: 'hasValue',
  least: 1,
  most: MOST_REPEATS,
});

const isRepeated = (form: { readonly readNumber: (at: number) => number }): boolean => form.readNumber(0) > 0;

export const VARIABLE_ACTION_BOXES: WiredDescriptions = {
  39: describeWith(
    { sources: [given, startValue], hasOpenSources: true, hasPicksInSources: true },
    variableOf(given, [check(3, 'wiredfurni.params.variables.value_settings.override_existing')]),
    amount(startValue, 'wiredfurni.params.variables.value_settings.initial_value'),
  ),
  40: describeWith(
    {
      sources: [{ ...given, title: 'wiredfurni.params.sources.merged.title.variables' }],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    variableOf(given),
  ),
  41: describeWith(
    { sources: [changed, operand], hasOpenSources: true, hasPicksInSources: true },
    variableOf(changed),
    menu('wiredfurni.params.variables.operation', 1, OPERATIONS),
    enabledWhen((form) => hasAmount(form.readNumber(1)), [amount(operand)]),
  ),
  45: giveFromChest(
    section(
      'wiredfurni.params.earnings_category',
      [select(5, 'wiredfurni.params.earnings_category', CURRENCIES)],
      'folded',
    ),
  ),
  46: giveFromChest(
    section(
      'wiredfurni.params.chest_iteration_type',
      [
        radioRows(
          5,
          titled([0, 1, 2], (choice) => `wiredfurni.params.chest_iteration_type.${choice}`),
        ),
      ],
      'folded',
    ),
  ),
  47: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.chests'),
        furnitureRow(1, 'wiredfurni.params.sources.furni.title.contracts'),
        repeats,
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    radios(
      'wiredfurni.params.contract.mode',
      0,
      titled([0, 1, 2], (choice) => `wiredfurni.params.contract.mode.${choice}`),
    ),
    enabledWhen(isRepeated, [amount(repeats, 'wiredfurni.params.contract.multiplier_selection')]),
    checks('wiredfurni.params.contract.timeout', [
      check(4, 'wiredfurni.params.contract.timeout.desc', {
        below: [namedNumber(5, 'wiredfurni.params.contract.timeout.selection', TIMEOUT)],
      }),
    ]),
  ),
  48: describeWith(
    { sources: [furnitureRow(0, 'wiredfurni.params.sources.furni.title', (form) => form.readNumber(0) === 0)] },
    usage('wiredfurni.params.cancel_transaction.usage_info'),
    radios(
      'wiredfurni.params.cancel_transaction.match_criteria',
      0,
      titled([0, 1], (choice) => `wiredfurni.params.cancel_transaction.match_criteria.${choice}`),
    ),
  ),
};
