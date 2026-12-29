import { For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { writeColorCode } from '../write-color.ts';
import { ChoiceField } from './choice-field.tsx';
import styles from './wired-fields.module.css';

export type Options<Value> = readonly SelectOption<Value>[];

export type FormOptions<Value> = Options<Value> | ((form: WiredForm) => Options<Value>);

interface NumberRange {
  readonly least: number;
  readonly most: number;
  readonly scale?: number;
}

const MOST_SLIDER_STEPS = 120;

export const listOptions = (titles: readonly string[], first = 0): Options<number> =>
  titles.map((title, position) => ({ value: first + position, title }));

export const readOptions = <Value,>(options: FormOptions<Value>, form: WiredForm): Options<Value> =>
  typeof options === 'function' ? options(form) : options;

export const check =
  (at: number, title: string): WiredField =>
  (props) => (
    <CheckField
      title={title}
      isChecked={props.form.readNumber(at) === 1}
      onChange={(isChecked) => props.form.writeNumber(at, isChecked ? 1 : 0)}
    />
  );

export const choice =
  (at: number, title: string, options: FormOptions<number>): WiredField =>
  (props) => (
    <ChoiceField
      title={title}
      options={readOptions(options, props.form)}
      value={props.form.readNumber(at)}
      onChange={(value) => props.form.writeNumber(at, value)}
    />
  );

export const number = (at: number, title: string, { least, most, scale = 1 }: NumberRange): WiredField => {
  const Field = most - least > MOST_SLIDER_STEPS ? NumberField : SliderField;
  return (props) => (
    <Field
      title={title}
      least={least * scale}
      most={most * scale}
      step={scale}
      exactStep={scale}
      value={Number((props.form.readNumber(at) * scale).toFixed(2))}
      onChange={(value) => props.form.writeNumber(at, Math.round(value / scale))}
    />
  );
};

export interface LinkedChoice extends SelectOption<number> {
  readonly follow: (numbers: readonly number[]) => readonly number[];
}

export const linkedChoice =
  (at: number, title: string, choices: readonly LinkedChoice[]): WiredField =>
  (props) => {
    const choose = (value: number): void => {
      const numbers = props.form.settings().numbers.with(at, value);
      props.form.change({ numbers: choices.find((option) => option.value === value)?.follow(numbers) ?? numbers });
    };
    return <ChoiceField title={title} options={choices} value={props.form.readNumber(at)} onChange={choose} />;
  };

export const bits = (at: number, title: string, options: Options<number>): WiredField => {
  const offered = options.reduce((mask, { value }) => mask | (1 << value), 0);
  return (props) => (
    <fieldset class={styles['checks']}>
      <legend class={styles['title']}>{title}</legend>
      <For each={options}>
        {(option) => (
          <CheckField
            title={option.title}
            isChecked={((props.form.readNumber(at) >> option.value) & 1) === 1}
            onChange={() => props.form.writeNumber(at, (props.form.readNumber(at) & offered) ^ (1 << option.value))}
          />
        )}
      </For>
    </fieldset>
  );
};

export const color =
  (at: number, options: readonly ColorOption[]): WiredField =>
  (props) => (
    <ColorChoice
      options={options}
      chosenCode={writeColorCode(props.form.readNumber(at))}
      onChoose={(hexCode) => props.form.writeNumber(at, Number.parseInt(hexCode, 16))}
    />
  );

export const note =
  (text: string): WiredField =>
  () => <p class={styles['note']}>{text}</p>;

export const group =
  (title: string, fields: readonly WiredField[]): WiredField =>
  (props) => (
    <section class={styles['group']}>
      <h3 class={styles['title']}>{title}</h3>
      <For each={fields}>{(Field) => <Field form={props.form} />}</For>
    </section>
  );

export const when =
  (at: number, values: readonly number[], fields: readonly WiredField[]): WiredField =>
  (props) => (
    <Show when={values.includes(props.form.readNumber(at))}>
      <For each={fields}>{(Field) => <Field form={props.form} />}</For>
    </Show>
  );
