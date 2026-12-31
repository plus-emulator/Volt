import type { WiredVariable } from '@volt/world';
import { LARGEST_INTEGER, SMALLEST_INTEGER } from '../integer-limits.ts';
import type { VariableWrite } from '../wired-menu-controls.ts';
import type { WiredCell } from '../wired-table/wired-table-cell.tsx';
import type { WiredTextReader } from '../wired-texts.tsx';
import { unpackValue } from './unpack-value.ts';

export interface VariableRow {
  readonly id: string;
  readonly variable: WiredVariable;
  readonly value: number;
}

export const MADE_BY_PLAYER = 0;
export const MADE_BY_HOTEL = 1;

const FIRST_KEPT = 10;
const LAST_KEPT = 11;
const HIDDEN_VALUE_COLOR = '#ff5733';
const UNPACKED_VALUE_COLOR = '#9b01c6';
const WHOLE_NUMBER = /^-?(?:\d+|0b[01]+|0x[\da-f]+)$/i;

export const isKept = ({ availability }: WiredVariable): boolean =>
  availability >= FIRST_KEPT && availability <= LAST_KEPT;

export const compareVariables = (first: WiredVariable, second: WiredVariable): number => {
  const isFirstOfHotel = first.type === MADE_BY_HOTEL;
  const isSecondOfHotel = second.type === MADE_BY_HOTEL;
  if (isFirstOfHotel !== isSecondOfHotel) return isFirstOfHotel ? 1 : -1;
  return isFirstOfHotel ? Number(second.id) - Number(first.id) : first.name.localeCompare(second.name);
};

export const describeValue = (variable: WiredVariable, value: number): string => {
  const valueName = unpackValue(variable, value) ?? variable.valueNames.get(value) ?? variable.fallbackName;
  return valueName === undefined ? String(value) : `${value} (${valueName})`;
};

const readWholeNumber = (words: string): number | undefined => {
  const typed = words.trim();
  if (!WHOLE_NUMBER.test(typed)) return undefined;
  const value = typed.startsWith('-') ? -Number(typed.slice(1)) : Number(typed);
  return value > SMALLEST_INTEGER && value <= LARGEST_INTEGER ? value : undefined;
};

export const readValueCell = (
  { value, variable }: Omit<VariableRow, 'id'>,
  text: WiredTextReader,
  onChange?: (write: VariableWrite) => void,
): WiredCell => {
  if (!variable.hasValue) return { text: '' };
  if (value === LARGEST_INTEGER || value === SMALLEST_INTEGER) {
    return {
      text: text('wiredmenu.inspection.flash_restriction.text'),
      hint: text('wiredmenu.inspection.flash_restriction.desc'),
      color: HIDDEN_VALUE_COLOR,
    };
  }
  const unpacked = unpackValue(variable, value);
  return {
    ...(unpacked
      ? {
          text: unpacked,
          hint: `${unpacked}\n${text('wiredmenu.inspection.packed_variable.desc')}`,
          color: UNPACKED_VALUE_COLOR,
        }
      : { text: describeValue(variable, value) }),
    copiedText: String(value),
    onChange:
      onChange && variable.canBeWritten
        ? (words) => {
            const wanted = readWholeNumber(words);
            if (wanted !== undefined) onChange({ variableId: variable.id, value: wanted, change: 'set' });
          }
        : undefined,
  };
};
