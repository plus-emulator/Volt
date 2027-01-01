import { NO_VARIABLE, PLAYER_HOLDER, ROOM_HOLDER, type WiredVariable } from '@volt/world';
import { createMemo } from 'solid-js';
import { VariableChooser } from '../variable-chooser/variable-chooser.tsx';
import { hasVariableOption, listVariables } from '../wired-fields/amount-row.ts';
import { check, checks } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, refusedWhen } from '../wired-fields/section.tsx';
import { amount } from '../wired-fields/variable-fields.tsx';
import { isKeptVariable } from '../is-kept-variable.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { NUMBERS, PARTS, SLOTS } from './leaderboard-record.ts';

const OPERAND_TITLE = 'wiredfurni.params.variable_leaderboard.filter.operand';
const FILTER = { slot: SLOTS.filter, holder: PLAYER_HOLDER };
const OPERAND = {
  title: OPERAND_TITLE,
  slot: SLOTS.operand,
  holder: ROOM_HOLDER,
  optionAt: NUMBERS.operandOption,
  numberAt: PARTS.operand,
  isTextPart: true,
} as const;

const canFilter = (variable: WiredVariable): boolean => isKeptVariable(variable) && !variable.isLimitedToStack;
const isFiltering = (form: WiredForm): boolean => form.readNumber(NUMBERS.hasFilter) === 1;
const isComparing = (form: WiredForm): boolean => isFiltering(form) && form.readNumber(NUMBERS.hasComparison) === 1;
const isMissing = (form: WiredForm, slot: number): boolean => ['', NO_VARIABLE].includes(form.readVariable(slot));

const filterVariable: WiredField = (props) => {
  const variables = createMemo(() => listVariables(props.form, FILTER));
  const choose = (chosen: WiredVariable | undefined): void => {
    props.form.writeVariable(FILTER.slot, chosen?.id ?? NO_VARIABLE);
    if (!chosen?.hasValue) props.form.writeNumber(NUMBERS.hasComparison, 0);
  };
  return (
    <VariableChooser
      title={props.form.text('wiredfurni.params.variable_leaderboard.filter.variable')}
      variables={variables()}
      chosenId={props.form.readVariable(FILTER.slot)}
      canChoose={canFilter}
      onChoose={choose}
    />
  );
};

const comparison = enabledWhen(
  (form) => isComparing(form) || form.variables().get(form.readVariable(FILTER.slot))?.hasValue === true,
  [
    check(NUMBERS.hasComparison, 'wiredfurni.params.variable_leaderboard.filter.compare', {
      below: [amount(OPERAND, OPERAND_TITLE)],
    }),
  ],
);

export const leaderboardFilter = checks(
  'wiredfurni.params.variable_leaderboard.section.filter',
  [
    enabledWhen(
      (form) => isFiltering(form) || listVariables(form, FILTER).some(canFilter),
      [
        check(NUMBERS.hasFilter, 'wiredfurni.params.variable_leaderboard.filter.enabled', {
          below: [filterVariable, comparison],
        }),
      ],
    ),
  ],
  'folded',
);

export const filterFaults: readonly WiredField[] = [
  refusedWhen(
    (form) => isFiltering(form) && isMissing(form, FILTER.slot),
    'wiredfurni.error.variable_leaderboard.filter_required',
  ),
  refusedWhen(
    (form) => isComparing(form) && hasVariableOption(form, OPERAND) && isMissing(form, OPERAND.slot),
    'wiredfurni.error.variable_leaderboard.global_operand_required',
  ),
];
