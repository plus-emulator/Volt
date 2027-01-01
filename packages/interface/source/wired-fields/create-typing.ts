import { NO_VARIABLE, type WiredVariable } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import {
  type AmountRow,
  hasVariableOption,
  limitAmount,
  listVariables,
  readAmount,
  writeAmount,
  writeVariableOption,
} from './amount-row.ts';
import { readTypedValue } from './read-typed-value.ts';

export interface ValueInputProps {
  readonly form: WiredForm;
  readonly row: AmountRow;
  readonly title: string;
}

export const createTyping = (props: ValueInputProps) => {
  const [typed, setTyped] = createSignal<string>();
  const [problem, setProblem] = createSignal<WiredTextKey>();
  onCleanup(props.form.watchFault(problem));
  const variables = createMemo(() => listVariables(props.form, props.row));
  const chosen = () => variables().find(({ id }) => id === props.form.readVariable(props.row.slot));
  const canChoose = (offered: WiredVariable): boolean => offered[props.row.need ?? 'hasValue'];
  const choose = (variable: WiredVariable | undefined): void => {
    writeVariableOption(props.form, props.row, true);
    props.form.writeVariable(props.row.slot, variable?.id ?? NO_VARIABLE);
  };
  const type = (words: string): void => {
    setTyped(words);
    const read = readTypedValue(words, variables().filter(canChoose));
    const isValid =
      read.kind === 'number' ? limitAmount(props.row, read.value) === read.value : read.found.length === 1;
    const isUnclear = read.kind === 'variable' && read.found.length > 1;
    const fault = isUnclear ? 'ambiguous' : 'invalid';
    setProblem(isValid ? undefined : `wiredfurni.params.variables.reference_value.${fault}`);
    if (read.kind === 'variable') choose(isValid ? read.found[0] : undefined);
    else {
      writeVariableOption(props.form, props.row, false);
      if (isValid) writeAmount(props.form, props.row, read.value);
    }
  };
  const settle = (): void => {
    if (problem() && hasVariableOption(props.form, props.row)) return;
    setTyped(undefined);
    setProblem(undefined);
  };
  const words = () =>
    typed() ??
    (hasVariableOption(props.form, props.row) ? (chosen()?.name ?? '') : `${readAmount(props.form, props.row)}`);
  const pick = (variable: WiredVariable | undefined): void => {
    setTyped(undefined);
    setProblem(undefined);
    choose(variable);
  };
  return { canChoose, chosen, pick, problem, settle, type, variables, words };
};
