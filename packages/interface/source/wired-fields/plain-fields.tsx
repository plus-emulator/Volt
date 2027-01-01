import { createEffect, For } from 'solid-js';
import { type FieldText, ownWords } from './field-text.ts';
import { ColorChoice, type ColorChoiceProps, type ColorOption } from '../color-choice/color-choice.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { writeColorCode } from '../write-color.ts';
import { type FieldOption, OptionRow, RadioRows } from './option-rows.tsx';
import optionStyles from './option-rows.module.css';
import { type Fold, section } from './section.tsx';

export type FormOptions<Value> = readonly FieldOption<Value>[] | ((form: WiredForm) => readonly FieldOption<Value>[]);

export const titled = <const Value extends number>(
  values: readonly Value[],
  name: (value: Value) => FieldText,
): readonly FieldOption[] => values.map((value) => ({ value, title: name(value) }));

export const listOptions = (titles: readonly string[], first = 0): readonly FieldOption[] =>
  titles.map((title, position) => ({ value: first + position, title: ownWords(title) }));

const readOptions = <Value,>(options: FormOptions<Value>, form: WiredForm): readonly FieldOption<Value>[] =>
  typeof options === 'function' ? options(form) : options;

export const nameOptions = <Value,>(form: WiredForm, options: FormOptions<Value>): readonly SelectOption<Value>[] =>
  readOptions(options, form).map(({ title, value }) => ({ value, title: form.text(title) }));

interface CheckParts extends Pick<FieldOption, 'beside' | 'below'> {
  readonly isChosen?: (value: number) => boolean;
}

const isOne = (value: number): boolean => value === 1;

export const check = (at: number, title: FieldText, { isChosen = isOne, ...parts }: CheckParts = {}): WiredField => {
  const option = { ...parts, title };
  return (props) => (
    <div class={optionStyles['cell']}>
      <OptionRow
        form={props.form}
        type="checkbox"
        option={option}
        isChosen={isChosen(props.form.readNumber(at))}
        onChange={(isChecked) => props.form.writeNumber(at, isChecked ? 1 : 0)}
      />
    </div>
  );
};

export const checks = (title: FieldText, fields: readonly WiredField[], fold?: Fold): WiredField =>
  section(
    title,
    [
      (props) => (
        <div>
          {fields.map((Field) => (
            <Field form={props.form} />
          ))}
        </div>
      ),
    ],
    fold,
  );

const EVERY_BIT = -1;

export const bitRows = (at: number, options: readonly FieldOption[], columns = 1): WiredField => {
  const offered = options.reduce((mask, { value }) => mask | (1 << value), 0);
  const readBits = (form: WiredForm): number => {
    const bits = form.readNumber(at);
    return bits === EVERY_BIT ? offered : bits;
  };
  return (props) => (
    <div class={optionStyles['rows']} style={{ '--columns': columns }}>
      <For each={options}>
        {(option) => (
          <div class={optionStyles['cell']}>
            <OptionRow
              form={props.form}
              type="checkbox"
              option={option}
              isChosen={((readBits(props.form) >> option.value) & 1) === 1}
              onChange={() => props.form.writeNumber(at, readBits(props.form) ^ (1 << option.value))}
            />
          </div>
        )}
      </For>
    </div>
  );
};

export const radioRows =
  (at: number, options: FormOptions<number>, columns?: number): WiredField =>
  (props) => (
    <RadioRows
      form={props.form}
      options={readOptions(options, props.form)}
      columns={columns}
      value={props.form.readNumber(at)}
      onChange={(value) => props.form.writeNumber(at, value)}
    />
  );

interface BoundChoice {
  readonly read: (form: WiredForm) => number;
  readonly write: (form: WiredForm, value: number) => void;
}

export const radiosOf = (title: FieldText, options: readonly FieldOption[], { read, write }: BoundChoice): WiredField =>
  section(title, [
    (props) => (
      <RadioRows
        form={props.form}
        options={options}
        value={read(props.form)}
        onChange={(value) => write(props.form, value)}
      />
    ),
  ]);

export const radios = (title: FieldText, at: number, options: FormOptions<number>): WiredField =>
  section(title, [radioRows(at, options)]);

export interface LinkedChoice extends FieldOption {
  readonly follow: (numbers: readonly number[], previous: number) => readonly number[];
}

const followChoice =
  (form: WiredForm, at: number, choices: readonly LinkedChoice[]) =>
  (value: number): void => {
    const previous = form.readNumber(at);
    const numbers = form.settings().numbers.with(at, value);
    form.change({ numbers: choices.find((option) => option.value === value)?.follow(numbers, previous) ?? numbers });
  };

export const linkedSelect =
  (at: number, title: FieldText, choices: readonly LinkedChoice[]): WiredField =>
  (props) => (
    <WiredSelect
      title={props.form.text(title)}
      options={nameOptions(props.form, choices)}
      value={props.form.readNumber(at)}
      onChange={followChoice(props.form, at, choices)}
    />
  );

export const named =
  (title: FieldText, Field: WiredField, look?: 'fitted'): WiredField =>
  (props) => (
    <div class={optionStyles['named']} data-look={look}>
      <span>{props.form.text(title)}</span>
      <Field form={props.form} />
    </div>
  );

export const selectOf =
  (title: FieldText, options: FormOptions<number>, { read, write }: BoundChoice): WiredField =>
  (props) => (
    <WiredSelect
      title={props.form.text(title)}
      options={nameOptions(props.form, options)}
      value={read(props.form)}
      onChange={(value) => write(props.form, value)}
    />
  );

export const select = (at: number, title: FieldText, options: FormOptions<number>): WiredField =>
  selectOf(title, options, {
    read: (form) => form.readNumber(at),
    write: (form, value) => form.writeNumber(at, value),
  });

export const fixedSelect =
  (title: FieldText, options: FormOptions<number>): WiredField =>
  (props) => (
    <WiredSelect
      isDisabled
      title={props.form.text(title)}
      options={nameOptions(props.form, options)}
      value={0}
      onChange={() => undefined}
    />
  );

export const menuOf = (title: FieldText, options: FormOptions<number>, choice: BoundChoice): WiredField =>
  section(title, [selectOf(title, options, choice)]);

export const menu = (title: FieldText, at: number, options: FormOptions<number>): WiredField =>
  section(title, [select(at, title, options)]);

export const linkedRows =
  (at: number, choices: readonly LinkedChoice[]): WiredField =>
  (props) => (
    <RadioRows
      form={props.form}
      options={choices}
      value={props.form.readNumber(at)}
      onChange={followChoice(props.form, at, choices)}
    />
  );

export const linkedRadios = (title: FieldText, at: number, choices: readonly LinkedChoice[]): WiredField =>
  section(title, [linkedRows(at, choices)]);

export const linkedMenu = (title: FieldText, at: number, choices: readonly LinkedChoice[]): WiredField =>
  section(title, [linkedSelect(at, title, choices)]);

const Swatches = (props: ColorChoiceProps) => (
  <div class={optionStyles['colors']}>
    <ColorChoice {...props} look="palette" />
  </div>
);

export const color =
  (at: number, options: readonly ColorOption[]): WiredField =>
  (props) => {
    const write = (hexCode: string): void => props.form.writeNumber(at, Number.parseInt(hexCode, 16));
    const chosenCode = () => writeColorCode(props.form.readNumber(at));
    const [first] = options;
    createEffect(
      () => options.some(({ hexCode }) => hexCode === chosenCode()),
      (isOffered) => {
        if (!isOffered && first) write(first.hexCode);
      },
    );
    return <Swatches options={options} chosenCode={chosenCode()} onChoose={write} />;
  };

export const indexedColor =
  (at: number, options: readonly ColorOption[]): WiredField =>
  (props) => (
    <Swatches
      options={options}
      chosenCode={options[props.form.readNumber(at)]?.hexCode ?? ''}
      onChoose={(chosen) =>
        props.form.writeNumber(
          at,
          options.findIndex(({ hexCode }) => hexCode === chosen),
        )
      }
    />
  );
