import type { WiredVariable } from '@volt/world';
import type { WiredTextReader } from '../wired-texts.tsx';
import { nameKnown } from '../name-known.ts';
import { HOLDER_KINDS } from './holder-kinds.ts';

type PropertyName =
  | 'name'
  | 'type'
  | 'target'
  | 'availability'
  | 'has_value'
  | 'can_write_to'
  | 'can_create_delete'
  | 'can_intercept'
  | 'is_always_available'
  | 'can_read_creation_time'
  | 'can_read_last_update_time'
  | 'is_text_connected';

export interface VariableProperty {
  readonly id: PropertyName;
  readonly value: string;
}

export interface ValueName {
  readonly id: string;
  readonly value: string;
}

const MOST_VALUE_NAMES = 400;
export const NAME_FACT: PropertyName = 'name';

const AVAILABILITIES = [0, 1, 10, 11, 20] as const;
const VARIABLE_TYPES = [0, 1, 2, 3] as const;

const describeAvailability = ({ availability }: WiredVariable, text: WiredTextReader): string => {
  const known = AVAILABILITIES.find((candidate) => candidate === availability);
  return known === undefined
    ? text('wiredfurni.params.variables.availability.misc')
    : text(`wiredfurni.params.variables.availability.${known}`);
};

const describeHolder = ({ holder }: WiredVariable, text: WiredTextReader): string => {
  const kind = HOLDER_KINDS.find((known) => known.holder === holder);
  return kind ? text(kind.textKey) : '';
};

export const listProperties = (variable: WiredVariable, text: WiredTextReader): readonly VariableProperty[] => {
  const answer = (isTrue: boolean): string => text(`wiredmenu.bool.${isTrue ? 'yes' : 'no'}`);
  return [
    { id: NAME_FACT, value: variable.name },
    {
      id: 'type',
      value: nameKnown(VARIABLE_TYPES, variable.type, (type) => text(`wiredfurni.params.variables.idtype.${type}`)),
    },
    { id: 'target', value: describeHolder(variable, text) },
    { id: 'availability', value: describeAvailability(variable, text) },
    { id: 'has_value', value: answer(variable.hasValue) },
    { id: 'can_write_to', value: answer(variable.canBeWritten) },
    { id: 'can_create_delete', value: answer(variable.canBeGiven) },
    { id: 'can_intercept', value: answer(variable.canBeIntercepted) },
    { id: 'is_always_available', value: answer(variable.isAlwaysAvailable) },
    { id: 'can_read_creation_time', value: answer(variable.hasCreationTime) },
    { id: 'can_read_last_update_time', value: answer(variable.hasUpdateTime) },
    { id: 'is_text_connected', value: answer(variable.valueNames.size > 0 || variable.fallbackName !== undefined) },
  ];
};

export const listValueNames = ({ valueNames, fallbackName }: WiredVariable): readonly ValueName[] => {
  const rows =
    valueNames.size > MOST_VALUE_NAMES
      ? []
      : [...valueNames]
          .toSorted(([first], [second]) => first - second)
          .map(([value, name]) => ({ id: String(value), value: name }));
  if (fallbackName !== undefined) rows.push({ id: '_', value: fallbackName });
  return rows;
};
