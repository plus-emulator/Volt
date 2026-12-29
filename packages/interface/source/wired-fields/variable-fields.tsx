import { NO_VARIABLE, type WiredVariable } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import { NumberField } from '../number-field/number-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { ChoiceField } from './choice-field.tsx';
import type { Options } from './plain-fields.tsx';
import { type HolderField, HolderSource, listHolders, nameHolder } from './source-fields.tsx';

interface VariableField extends Partial<HolderField> {
  readonly slot: number;
  readonly holder?: number;
  readonly need?: 'canBeGiven' | 'canBeWritten' | 'hasValue';
  readonly sameHolderAt?: number;
  readonly sameHolder?: number;
}

interface AmountField extends VariableField {
  readonly at: number;
  readonly optionAt: number;
  readonly numberAt: number;
  readonly highAt?: number;
  readonly least?: number;
  readonly most?: number;
}

const USER_VARIABLE = 0;

const largestNumber = ({ highAt }: AmountField): number =>
  highAt === undefined ? LARGEST_INTEGER : Number.MAX_SAFE_INTEGER;

const compareVariables = (first: WiredVariable, second: WiredVariable): number =>
  Number(second.type === USER_VARIABLE) - Number(first.type === USER_VARIABLE) || first.name.localeCompare(second.name);

const listVariables = (form: WiredForm, field: VariableField): Options<string> => {
  const wantedHolder = field.at === undefined ? field.holder : form.readNumber(field.at);
  const fitting = [...form.variables().values()].filter(
    (variable) =>
      !variable.isHidden &&
      (wantedHolder === undefined || variable.holder === wantedHolder) &&
      (field.need === undefined || variable[field.need]),
  );
  return [
    { value: NO_VARIABLE, title: 'No variable' },
    ...fitting.toSorted(compareVariables).map(({ holder, id, name }) => ({
      value: id,
      title: wantedHolder === undefined ? `${name}, ${nameHolder(holder)}` : name,
    })),
  ];
};

const VariableHolder = (props: { readonly form: WiredForm; readonly field: VariableField }) => {
  const change = (at: number, chosen: number): void => {
    props.form.writeNumber(at, chosen);
    props.form.writeVariable(props.field.slot, NO_VARIABLE);
    if (props.field.sameHolderAt !== undefined) props.form.writeNumber(props.field.sameHolderAt, 0);
  };
  return (
    <Show when={props.field.at !== undefined && { at: props.field.at }}>
      {(position) => (
        <>
          <ChoiceField
            title="Held by"
            options={listHolders(props.field.holders)}
            value={props.form.readNumber(position().at)}
            onChange={(chosen) => change(position().at, chosen)}
          />
          <HolderSource form={props.form} holder={props.form.readNumber(position().at)} slots={props.field} />
        </>
      )}
    </Show>
  );
};

const SameHolder = (props: { readonly form: WiredForm; readonly field: VariableField }) => {
  const canBeSame = (): boolean =>
    props.field.sameHolder === undefined || props.form.readNumber(props.field.at ?? 0) === props.field.sameHolder;
  return (
    <Show when={props.field.sameHolderAt !== undefined && canBeSame() && { at: props.field.sameHolderAt }}>
      {(position) => (
        <CheckField
          title="Read it from the same furniture or avatar"
          isChecked={props.form.readNumber(position().at) === 1}
          onChange={(isChecked) => props.form.writeNumber(position().at, isChecked ? 1 : 0)}
        />
      )}
    </Show>
  );
};

export const variable =
  (title: string, field: VariableField): WiredField =>
  (props) => (
    <>
      <VariableHolder form={props.form} field={field} />
      <SelectField
        title={title}
        options={listVariables(props.form, field)}
        value={props.form.readVariable(field.slot)}
        onChange={(id) => props.form.writeVariable(field.slot, id)}
      />
      <SameHolder form={props.form} field={field} />
    </>
  );

const AMOUNT_OPTIONS: Options<number> = [
  { value: 0, title: 'A number' },
  { value: 1, title: 'A variable' },
];

const readLiteral = (form: WiredForm, { highAt, numberAt }: AmountField): number =>
  highAt === undefined ? form.readNumber(numberAt) : form.readLong(highAt, numberAt);

const Literal = (props: { readonly form: WiredForm; readonly field: AmountField }) => (
  <NumberField
    title="Number"
    least={props.field.least ?? -largestNumber(props.field)}
    most={props.field.most ?? largestNumber(props.field)}
    value={readLiteral(props.form, props.field)}
    onChange={(value) => {
      const { highAt, numberAt } = props.field;
      if (highAt === undefined) props.form.writeNumber(numberAt, value);
      else props.form.writeLong(highAt, numberAt, value);
    }}
  />
);

export const amount = (title: string, field: AmountField): WiredField => {
  const Variable = variable('Variable', { need: 'hasValue', ...field });
  return (props) => (
    <>
      <ChoiceField
        title={title}
        options={AMOUNT_OPTIONS}
        value={props.form.readNumber(field.optionAt)}
        onChange={(option) => props.form.writeNumber(field.optionAt, option)}
      />
      <Show when={props.form.readNumber(field.optionAt) === 1} fallback={<Literal form={props.form} field={field} />}>
        <Variable form={props.form} />
      </Show>
    </>
  );
};

export const sharedVariable =
  (slot: number, title: string): WiredField =>
  (props) => (
    <SelectField
      title={title}
      options={props.form.box.suggestions.sharedVariables.map((shared) => ({
        value: shared.variable.id,
        title: `${shared.variable.name}, ${shared.roomName}`,
      }))}
      value={props.form.readVariable(slot)}
      onChange={(id) => props.form.writeVariable(slot, id)}
    />
  );
