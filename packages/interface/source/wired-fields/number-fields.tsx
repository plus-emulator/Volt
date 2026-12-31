import { Show } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import { SliderSteps } from '../slider-field/slider-steps.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './number-fields.module.css';
import { type Fold, Section } from './section.tsx';

export interface NumberRange {
  readonly least: number;
  readonly most: number;
  readonly scale?: number;
}

interface SliderLook extends NumberRange {
  readonly name?: string;
  readonly fold?: Fold;
  readonly nameValue?: (value: number) => string | number;
}

interface BoundNumber {
  readonly read: (form: WiredForm) => number;
  readonly write: (form: WiredForm, value: number) => void;
}

const DECIMALS = 2;
const LONGEST_SHORT_NUMBER = 99_999;

const scaleNumber = (value: number, scale: number): number => Number((value * scale).toFixed(DECIMALS));

interface ScaledInputProps {
  readonly label: string;
  readonly range: NumberRange;
  readonly value: number;
  readonly onChange: (value: number) => void;
}

const ScaledInput = (props: ScaledInputProps) => {
  const scale = () => props.range.scale ?? 1;
  return (
    <span class={styles['number']} data-long={props.range.most * scale() > LONGEST_SHORT_NUMBER ? '' : undefined}>
      <NumberInput
        label={props.label}
        least={props.range.least * scale()}
        most={props.range.most * scale()}
        step={scale()}
        value={scaleNumber(props.value, scale())}
        onChange={(value) => props.onChange(Math.round(value / scale()))}
      />
    </span>
  );
};

export const sliderOf =
  (
    title: FieldText,
    { fold, name, scale = 1, nameValue = (value) => scaleNumber(value, scale), ...range }: SliderLook,
    { read, write }: BoundNumber,
  ): WiredField =>
  (props) => {
    const value = (): number => read(props.form);
    const heading = (): string => props.form.text(title, name ? { [name]: nameValue(value()) } : {});
    return (
      <Section
        title={heading()}
        fold={fold}
        beside={
          <Show when={name === undefined}>
            <ScaledInput
              label={heading()}
              range={{ ...range, scale }}
              value={value()}
              onChange={(changed) => write(props.form, changed)}
            />
          </Show>
        }
      >
        <div class={styles['steps']}>
          <SliderSteps
            title={heading()}
            least={range.least}
            most={range.most}
            value={value()}
            onChange={(changed) => write(props.form, changed)}
          />
        </div>
      </Section>
    );
  };

export const slider = (title: FieldText, at: number, look: SliderLook): WiredField =>
  sliderOf(title, look, {
    read: (form) => form.readNumber(at),
    write: (form, value) => form.writeNumber(at, value),
  });

export const number =
  (at: number, title: FieldText, range: NumberRange): WiredField =>
  (props) => (
    <ScaledInput
      label={props.form.text(title)}
      range={range}
      value={props.form.readNumber(at)}
      onChange={(value) => props.form.writeNumber(at, value)}
    />
  );

export const longNumber = (highAt: number, lowAt: number, title: FieldText): WiredField => {
  const range = { least: -Number.MAX_SAFE_INTEGER, most: Number.MAX_SAFE_INTEGER };
  return (props) => (
    <div class={styles['named']}>
      <span>{props.form.text(title)}</span>
      <ScaledInput
        label={props.form.text(title)}
        range={range}
        value={props.form.readLong(highAt, lowAt)}
        onChange={(value) => props.form.writeLong(highAt, lowAt, value)}
      />
    </div>
  );
};

export const namedNumber = (at: number, title: FieldText, range: NumberRange): WiredField => {
  const Input = number(at, title, range);
  return (props) => (
    <div class={styles['named']}>
      <span>{props.form.text(title)}</span>
      <Input form={props.form} />
    </div>
  );
};
