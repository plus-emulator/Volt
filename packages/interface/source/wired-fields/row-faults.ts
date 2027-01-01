import type { WiredForm } from '../wired-panel/wired-form.ts';
import { type FieldText, filled } from './field-text.ts';
import { readCount, readRowKey } from './row-fields.tsx';
import { refusedFor } from './section.tsx';

interface RowRules {
  readonly findFault: (form: WiredForm, position: number) => FieldText | undefined;
  readonly readDestination?: (form: WiredForm, position: number) => string;
}

const LONGEST_NAME = 40;
const MOST_TEXT_BYTES = 3000;
const MOST_NUMBER_CHARACTERS = 400;
const MOST_ID_CHARACTERS = 240;
const NAME = /^\w+$/;
const TRIGGER_TEXT = 'trigger_text';

export const countBytes = (words: string): number => new TextEncoder().encode(words).length;

const hasWrongLength = (name: string): boolean => name === '' || name.length > LONGEST_NAME;

const findKeyFault = (key: string): FieldText | undefined => {
  if (hasWrongLength(key)) return 'wiredfurni.error.link.key_length';
  return NAME.test(key) ? undefined : 'wiredfurni.error.variables.name_syntax';
};

export const findPlaceholderFault = (name: string): FieldText | undefined => {
  if (hasWrongLength(name)) return 'wiredfurni.error.placeholder.name_length';
  if (!NAME.test(name)) return 'wiredfurni.error.placeholder.name_syntax';
  return name === TRIGGER_TEXT ? 'wiredfurni.error.placeholder.reserved' : undefined;
};

const isTooLarge = (form: WiredForm): boolean => {
  const { numbers, text, variableIds } = form.settings();
  return (
    countBytes(text) > MOST_TEXT_BYTES ||
    numbers.join('|').length > MOST_NUMBER_CHARACTERS ||
    variableIds.join('|').length > MOST_ID_CHARACTERS
  );
};

const findRowFault = (form: WiredForm, { findFault, readDestination }: RowRules): FieldText | undefined => {
  const taken = new Set<string>();
  const isTaken = (name: string): boolean => taken.size === taken.add(name).size;
  for (let position = 0; position < readCount(form); position += 1) {
    const key = readRowKey(form, position);
    const fault = findKeyFault(key) ?? findFault(form, position);
    if (fault) return filled('wiredfurni.params.link.row_error', { number: position + 1, error: form.text(fault) });
    if (isTaken(`key:${key}`)) return 'wiredfurni.error.variables.name_uniq';
    const destination = readDestination?.(form, position);
    if (destination && isTaken(destination)) return 'wiredfurni.error.link.destination_conflict';
  }
  return undefined;
};

export const rowFaults = (rules: RowRules) =>
  refusedFor(
    (form) =>
      findRowFault(form, rules) ?? (isTooLarge(form) ? 'wiredfurni.error.link.configuration_too_large' : undefined),
  );
