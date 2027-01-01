import { NO_VARIABLE, type WiredVariable } from '@volt/world';
import type { AmountRow } from '../wired-fields/amount-row.ts';
import { type FieldText, filled } from '../wired-fields/field-text.ts';
import { STACK_HOLDER } from '../wired-fields/holder-choice.tsx';
import { select, selectOf } from '../wired-fields/plain-fields.tsx';
import { countBytes, findPlaceholderFault, rowFaults } from '../wired-fields/row-faults.ts';
import { MOST_ROWS, readRowText, rows, rowText } from '../wired-fields/row-fields.tsx';
import { when } from '../wired-fields/section.tsx';
import { amountInput, variableSelect } from '../wired-fields/variable-fields.tsx';
import type { SourceRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { EVERY_HOLDER, REFERENCE_TITLE } from './shared-choices.ts';

const LONGEST_MESSAGE = 200;
const LONGEST_PLACEHOLDER = 40;
const NUMBERS_PER_ROW = 3;
const MADE_BY_PLAYER = 0;
const NUMBER = 0;
const VALUE = 1;
const VALUE_TEXT = 2;
const MESSAGE = 3;
const PLACEHOLDER = 0;
const VARIABLE = 1;
const MISSING_SOURCE = 'wiredfurni.params.link.select_source_variable';

const SENT_KINDS = [
  { value: NUMBER, title: 'wiredfurni.params.link.source.number' },
  { value: VALUE_TEXT, title: 'wiredfurni.params.link.source.variable_text' },
  { value: MESSAGE, title: 'wiredfurni.params.link.source.message' },
] as const;
const DESTINATIONS = [
  { value: PLACEHOLDER, title: 'wiredfurni.params.link.destination.placeholder' },
  { value: VARIABLE, title: 'wiredfurni.params.link.destination.variable' },
] as const;

const sentValue = (row: number) => {
  const optionAt = 1 + row * NUMBERS_PER_ROW;
  return {
    title: REFERENCE_TITLE,
    optionAt,
    numberAt: optionAt + 1,
    holderAt: optionAt + 2,
    furniture: row + 1,
    player: row,
    slot: row,
    holders: EVERY_HOLDER,
    need: 'hasValue',
    isUsed: (form) => row < form.readNumber(0) && [VALUE, VALUE_TEXT].includes(form.readNumber(optionAt)),
  } as const satisfies AmountRow;
};

export const listSentSources = (): readonly SourceRow[] =>
  Array.from({ length: MOST_ROWS }, (_unused, row) => sentValue(row));

const findSourceFault = (form: WiredForm, row: number): FieldText | undefined => {
  const chosen = form.variables().get(form.readVariable(row));
  return chosen?.hasValue && chosen.holder === form.readNumber(sentValue(row).holderAt) ? undefined : MISSING_SOURCE;
};

const findSentFault = (form: WiredForm, row: number): FieldText | undefined => {
  switch (form.readNumber(sentValue(row).optionAt)) {
    case VALUE:
      return findSourceFault(form, row);
    case VALUE_TEXT:
      return form.readVariable(row) === NO_VARIABLE ? undefined : findSourceFault(form, row);
    case MESSAGE:
      return countBytes(readRowText(form, row)) > LONGEST_MESSAGE
        ? filled('wiredfurni.error.too_much_text', { limit: LONGEST_MESSAGE })
        : undefined;
    default:
      return undefined;
  }
};

export const sentRows = [
  ...rows((row) => {
    const value = sentValue(row);
    const at = value.optionAt;
    return {
      beside: selectOf('wiredfurni.params.link.source', SENT_KINDS, {
        read: (form) => (form.readNumber(at) === VALUE ? NUMBER : form.readNumber(at)),
        write: (form, chosen) => form.writeNumber(at, chosen),
      }),
      below: [
        when(at, [NUMBER, VALUE], [amountInput(value, 'wiredfurni.params.link.value')]),
        when(at, [VALUE_TEXT], [variableSelect({ slot: row, holderAt: at + 2, need: 'hasValue' })]),
        when(at, [MESSAGE], [rowText(row, 'wiredfurni.params.link.message', { longest: LONGEST_MESSAGE })]),
      ],
    };
  }),
  rowFaults({ findFault: findSentFault }),
];

const isPlaceholder = (form: WiredForm, row: number): boolean => form.readNumber(1 + row) === PLACEHOLDER;

const canCapture = (chosen: WiredVariable | undefined): boolean =>
  chosen?.type === MADE_BY_PLAYER &&
  chosen.holder === STACK_HOLDER &&
  chosen.hasValue &&
  chosen.canBeGiven &&
  chosen.canBeWritten;

const findCaptureFault = (form: WiredForm, row: number): FieldText | undefined => {
  if (isPlaceholder(form, row)) return findPlaceholderFault(readRowText(form, row));
  return canCapture(form.variables().get(form.readVariable(row)))
    ? undefined
    : 'wiredfurni.error.link.invalid_capture_variable';
};

export const receivedRows = [
  ...rows((row) => ({
    beside: select(1 + row, 'wiredfurni.params.link.destination', DESTINATIONS),
    below: [
      when(
        1 + row,
        [PLACEHOLDER],
        [
          rowText(row, 'wiredfurni.params.link.placeholder', {
            longest: LONGEST_PLACEHOLDER,
            tidy: (name) => name.toLowerCase(),
          }),
        ],
      ),
      when(1 + row, [VARIABLE], [variableSelect({ slot: row, holder: STACK_HOLDER, need: 'canBeWritten' })]),
    ],
  })),
  rowFaults({
    findFault: findCaptureFault,
    readDestination: (form, row) =>
      isPlaceholder(form, row) ? `text:${readRowText(form, row)}` : `variable:${form.readVariable(row)}`,
  }),
];
