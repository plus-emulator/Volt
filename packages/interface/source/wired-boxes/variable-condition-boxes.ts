import type { FieldText } from '../wired-fields/field-text.ts';
import { radioRows, select, titled } from '../wired-fields/plain-fields.tsx';
import { row, section } from '../wired-fields/section.tsx';
import { amount, amountInput, variableOf } from '../wired-fields/variable-fields.tsx';
import { furnitureRow } from '../wired-panel/source-rows.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { compareSigns, EVERY_HOLDER, referTo, RUN_HOLDERS } from './shared-choices.ts';
import { describeWith, type WiredDescription, type WiredDescriptions } from './wired-description.ts';

const VARIABLE_SOURCE = 'wiredfurni.params.sources.merged.title.variables';

const held = {
  title: VARIABLE_SOURCE,
  holderAt: 0,
  furniture: 0,
  player: 0,
  slot: 0,
  holders: RUN_HOLDERS,
} as const;

const kept = describeWith({ sources: [held], hasOpenSources: true, hasPicksInSources: true }, variableOf(held));

const valued = { ...held, holders: EVERY_HOLDER, need: 'hasValue' } as const;

const reference = referTo({
  optionAt: 2,
  highAt: 3,
  numberAt: 4,
  holderAt: 5,
  slot: 1,
  furniture: 1,
  player: 1,
  need: 'hasValue',
  sameHolderAt: 6,
});

const aged = { ...held, holders: EVERY_HOLDER } as const;

const age = referTo({
  optionAt: 6,
  highAt: 3,
  numberAt: 4,
  holderAt: 7,
  slot: 1,
  furniture: 1,
  player: 1,
  need: 'hasValue',
  least: 0,
});

const ageField: WiredField = amountInput(age, 'wiredfurni.params.variables.time_selection');

const chest = (furnitureRows: readonly FieldText[]): WiredDescription => {
  const wanted = referTo({
    optionAt: 1,
    numberAt: 0,
    holderAt: 2,
    slot: 0,
    furniture: furnitureRows.length,
    player: 0,
    need: 'hasValue',
    least: 0,
    most: 1_000_000,
  });
  return describeWith(
    {
      sources: [...furnitureRows.map((title, slot) => furnitureRow(slot, title)), wanted],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    compareSigns(3),
    amount(wanted, 'wiredfurni.params.chest_compare_amount'),
  );
};

export const VARIABLE_CONDITION_BOXES: WiredDescriptions = {
  40: kept,
  41: kept,
  42: describeWith(
    { sources: [valued, reference], hasOpenSources: true, hasPicksInSources: true },
    variableOf(valued),
    compareSigns(1),
    amount(reference),
  ),
  43: describeWith(
    { sources: [aged, age], hasOpenSources: true, hasPicksInSources: true, width: 1.4 },
    variableOf(aged),
    section('wiredfurni.params.variables.compare_value', [
      radioRows(
        2,
        titled([0, 1], (value) => `wiredfurni.params.variables.compare_value.${value}`),
        2,
      ),
    ]),
    section('wiredfurni.params.comparison_selection', [
      radioRows(
        1,
        titled([0, 2], (value) => `wiredfurni.params.comparison.${value}`),
        2,
      ),
    ]),
    section('wiredfurni.params.variables.time_selection', [
      row(
        ageField,
        select(
          5,
          'wiredfurni.params.variables.duration',
          titled([0, 1, 2, 3, 4, 5, 6, 7], (value) => `wiredfurni.params.variables.duration.${value}`),
        ),
      ),
    ]),
  ),
  45: chest(['wiredfurni.params.sources.furni.title.chests']),
  46: chest(['wiredfurni.params.sources.furni.title.item_types', 'wiredfurni.params.sources.furni.title.chests']),
};
