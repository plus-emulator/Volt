import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { STACK_HOLDER } from '../wired-fields/holder-choice.tsx';
import { usage, warning } from '../wired-fields/note.tsx';
import { number, slider } from '../wired-fields/number-fields.tsx';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { check, checks, menu, radioRows, radios, radiosOf, titled } from '../wired-fields/plain-fields.tsx';
import { section } from '../wired-fields/section.tsx';
import { variableName } from '../wired-fields/text-fields.tsx';
import { amount, variable, variableOf } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { asText, FURNITURE_NAMES, manyNames, NAMES, PLAYER_NAMES } from './placeholder-fields.ts';
import { PROJECTILE } from './projectile-box.ts';
import { EVERY_HOLDER, LONGEST_NAME, referTo } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const COUNTED = -1;
const FIRST_COUNTED = 4;
const MOST_CONDITIONS = 1000;

const SORTINGS = titled([0, 1, 2, 3, 4, 5], (value) => `wiredfurni.params.variables.sort_by.${value}`);

const placeholder = variableName('wiredfurni.params.texts.placeholder_name', { longest: LONGEST_NAME, mark: '$' });

const conditionCount = [number(2, 'wiredfurni.params.eval_mode', { least: 0, most: MOST_CONDITIONS, width: 43 })];

const EVALUATIONS: readonly FieldOption[] = [
  ...titled([0, 1, 2, 3], (value) => `wiredfurni.params.eval_mode.${value}`),
  ...titled([0, 1, 2], (comparison) => `wiredfurni.params.eval_mode.cmp.${comparison}`).map(({ title, value }) => ({
    value: FIRST_COUNTED + value,
    title,
    beside: conditionCount,
  })),
];

const evaluation = radiosOf('wiredfurni.params.eval_mode', EVALUATIONS, {
  read: (form) => (form.readNumber(0) === COUNTED ? FIRST_COUNTED + form.readNumber(1) : form.readNumber(0)),
  write: (form, chosen) => {
    form.writeNumber(0, chosen < FIRST_COUNTED ? chosen : COUNTED);
    if (chosen >= FIRST_COUNTED) form.writeNumber(1, chosen - FIRST_COUNTED);
  },
});

const keptAmount = (at: number, slot: number) =>
  referTo({
    optionAt: at,
    numberAt: 0,
    holderAt: at + 1,
    slot,
    furniture: 0,
    player: 0,
    need: 'hasValue',
    least: 1,
    most: 1000,
  });

const kept = keptAmount(1, 0);
const keepSome = describeWith(
  { sources: [kept], hasPicksInSources: true },
  amount(kept, 'wiredfurni.params.setfilter'),
);

const keptOfSorted = keptAmount(2, 1);
const keepSorted = (holder: number) =>
  describeWith(
    { sources: [keptOfSorted], hasPicksInSources: true },
    variable({ slot: 0, holder }),
    menu('wiredfurni.params.variables.sort_by', 1, SORTINGS),
    amount(keptOfSorted, 'wiredfurni.params.setfilter'),
  );

const written = {
  title: 'wiredfurni.params.sources.merged.title.variables',
  holderAt: 1,
  furniture: 0,
  player: 0,
  slot: 0,
  holders: EVERY_HOLDER,
} as const;

type Side = 'payment' | 'reward';

const contractAmount = (at: number, side: number, name: Side) =>
  referTo({
    title: `wiredfurni.params.sources.merged.title.variables_reference_${name}`,
    optionAt: at + 2,
    numberAt: at + 3,
    holderAt: at + 4,
    slot: side,
    furniture: 2 + side,
    player: side,
    need: 'hasValue',
    least: 1,
    most: 100_000,
    isUsed: (form) => form.readNumber(at) === 1 && form.readNumber(at + 2) === 1,
  });

const payment = contractAmount(0, 0, 'payment');
const reward = contractAmount(5, 1, 'reward');

const contractSide = (at: number, name: Side, wanted: typeof payment) =>
  checks(
    `wiredfurni.params.custom_contract.${name}`,
    [
      check(at, `wiredfurni.params.custom_contract.enable_${name}`, {
        below: [
          section('wiredfurni.params.custom_contract.element_type_selection', [
            radioRows(
              at + 1,
              titled([0, 1], (value) => `wiredfurni.params.custom_contract.element_type_selection.${value}`),
              2,
            ),
          ]),
          amount(wanted, 'wiredfurni.params.custom_contract.amount_selection'),
        ],
      }),
    ],
    'folded',
  );

const givesFurniture = (at: number) => (form: { readonly readNumber: (at: number) => number }) =>
  form.readNumber(at) === 1 && form.readNumber(at + 1) === 1;

const curve = referTo({
  optionAt: 0,
  numberAt: 1,
  holderAt: 2,
  slot: 0,
  furniture: 0,
  player: 0,
  need: 'hasValue',
  least: -1000,
  most: 1000,
});

export const ADDON_BOXES: WiredDescriptions = {
  0: describe(usage('wiredfurni.params.cond_eval.note'), evaluation),
  1: describe(
    slider('wiredfurni.params.pickamount', 1, { least: 1, most: 100, name: 'picks' }),
    slider('wiredfurni.params.skipactions', 0, { least: 0, most: 100, name: 'skips' }),
  ),
  2: describe(),
  5: describe(
    slider('wiredfurni.params.setexecutions', 0, { least: 1, most: 100, name: 'amount' }),
    slider('wiredfurni.params.settimewindow', 1, { least: 1, most: 120, scale: 0.5, name: 'timewindow' }),
  ),
  6: describe(),
  7: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.physics.0', (form) => form.readNumber(1) === 1),
        furnitureRow(1, 'wiredfurni.params.sources.furni.title.physics.1', (form) => form.readNumber(3) === 1),
        playerRow(0, 'wiredfurni.params.sources.users.title.physics.0', (form) => form.readNumber(2) === 1),
      ],
    },
    checks('wiredfurni.params.select_options', [
      check(0, 'wiredfurni.params.movephysics.keep_altitude'),
      check(1, 'wiredfurni.params.movephysics.move_through_furni'),
      check(2, 'wiredfurni.params.movephysics.move_through_users'),
      check(3, 'wiredfurni.params.movephysics.block_by_furni'),
    ]),
  ),
  8: describeWith(
    { sources: [playerRow(0, 'wiredfurni.params.sources.users.title.carry')], hasOpenSources: true },
    radios(
      'wiredfurni.params.carry_mode',
      0,
      titled([0, 1], (value) => `wiredfurni.params.carry_mode.${value}`),
    ),
  ),
  9: describe(slider('wiredfurni.params.setanimationtime2', 0, { least: 50, most: 2000 })),
  10: keepSome,
  11: keepSome,
  12: keepSorted(FURNITURE_HOLDER),
  13: keepSorted(PLAYER_HOLDER),
  14: describe(placeholder, manyNames(PLAYER_NAMES)),
  15: describeWith(
    { sources: [written], hasOpenSources: true, hasPicksInSources: true },
    placeholder,
    variableOf(written),
    asText('wiredfurni.params.texts.variable_display_type', 2),
    manyNames(NAMES),
  ),
  16: describe(
    variableName('wiredfurni.params.texts.capturer_name', { longest: LONGEST_NAME, mark: '#' }),
    variable({ slot: 0, holder: STACK_HOLDER, need: 'canBeWritten' }),
    asText('wiredfurni.params.texts.variable_input_type', 0),
  ),
  17: describe(),
  18: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.item_types'),
        furnitureRow(1, 'wiredfurni.params.sources.furni.title.chests'),
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    usage('wiredfurni.params.chest_item_type_scanner.info'),
    variable({ slot: 0, holder: STACK_HOLDER, need: 'canBeWritten' }),
    section(
      'wiredfurni.params.chest_item_type_scanner',
      [
        radioRows(
          0,
          titled([0, 1], (value) => `wiredfurni.params.chest_item_type_scanner.${value}`),
        ),
      ],
      'folded',
    ),
  ),
  19: describeWith({ hasOpenSources: true, hasPicksInSources: true }, placeholder, manyNames(FURNITURE_NAMES)),
  20: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.sources.furni.title.payment', givesFurniture(0)),
        furnitureRow(1, 'wiredfurni.params.sources.furni.title.reward', givesFurniture(5)),
        payment,
        reward,
      ],
      hasPicksInSources: true,
      width: 1.2,
    },
    warning('wiredfurni.params.custom_contract.usage_warning'),
    contractSide(0, 'payment', payment),
    contractSide(5, 'reward', reward),
  ),
  21: PROJECTILE,
  22: describeWith({ sources: [curve], hasPicksInSources: true }, amount(curve, 'wiredfurni.params.jump_strength')),
};
