import type { WiredVariable } from '@volt/world';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import type { SourceRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';

export interface VariableNeeds {
  readonly slot: number;
  readonly holder?: number;
  readonly holderAt?: number;
  readonly need?: 'canBeGiven' | 'canBeWritten' | 'hasValue' | undefined;
}

export interface VariableRow extends SourceRow {
  readonly slot: number;
  readonly holder?: number;
  readonly need?: VariableNeeds['need'];
}

export interface AmountRow extends VariableRow {
  readonly optionAt: number;
  readonly firstOption?: number;
  readonly numberAt: number;
  readonly highAt?: number;
  readonly isTextPart?: boolean;
  readonly least?: number;
  readonly most?: number;
}

type OptionPlace = Pick<AmountRow, 'firstOption' | 'optionAt'>;

export const hasVariableOption = (form: WiredForm, { firstOption = 0, optionAt }: OptionPlace): boolean =>
  form.readNumber(optionAt) === firstOption + 1;

export const writeVariableOption = (
  form: WiredForm,
  { firstOption = 0, optionAt }: OptionPlace,
  isVariable: boolean,
): void => form.writeNumber(optionAt, firstOption + (isVariable ? 1 : 0));

export const listVariables = (form: WiredForm, { holder, holderAt, slot }: VariableNeeds): readonly WiredVariable[] => {
  const wantedHolder = holderAt === undefined ? holder : form.readNumber(holderAt);
  const chosenId = form.readVariable(slot);
  return [...form.variables().values()].filter(
    (variable) =>
      (!variable.isHidden || variable.id === chosenId) &&
      (wantedHolder === undefined || variable.holder === wantedHolder),
  );
};

export const readAmount = (form: WiredForm, { highAt, isTextPart, numberAt }: AmountRow): number => {
  if (isTextPart) return Number(form.readPart(numberAt)) || 0;
  return highAt === undefined ? form.readNumber(numberAt) : form.readLong(highAt, numberAt);
};

export const writeAmount = (form: WiredForm, { highAt, isTextPart, numberAt }: AmountRow, value: number): void => {
  if (isTextPart) form.writePart(numberAt, `${value}`);
  else if (highAt === undefined) form.writeNumber(numberAt, value);
  else form.writeLong(highAt, numberAt, value);
};

export const limitAmount = ({ highAt, least, most }: AmountRow, value: number): number => {
  const largest = highAt === undefined ? LARGEST_INTEGER : Number.MAX_SAFE_INTEGER;
  return Math.min(most ?? largest, Math.max(least ?? -largest, value));
};
