import { type Element as SolidElement, Show } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import { SliderSteps } from '../slider-field/slider-steps.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './number-fields.module.css';
import { named } from './plain-fields.tsx';
import { type Fold, Section } from './section.tsx';

export interface NumberRange {
  readonly least: number;
  readonly most: number;
  readonly scale?: number;
  readonly width?: number | 'full';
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
const USUAL_WIDTH = 53;
const SLIDER_NUMBER_WIDTH = 48;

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
    <span
      class={styles['number']}
      data-full={props.range.width === 'full' ? '' : undefined}
      style={{ '--number-width': props.range.width ?? USUAL_WIDTH }}
    >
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

interface SliderSectionProps extends ScaledInputProps {
  readonly fold?: Fold | undefined;
  readonly hasInput?: boolean;
  readonly aside?: SolidElement;
}

export const SliderSection = (props: SliderSectionProps) => (
  <Section
    title={props.label}
    fold={props.fold}
    aside={props.aside}
    beside={
      <Show when={props.hasInput !== false}>
        <ScaledInput
          label={props.label}
          range={{ width: SLIDER_NUMBER_WIDTH, ...props.range }}
          value={props.value}
          onChange={props.onChange}
        />
      </Show>
    }
  >
    <div class={styles['steps']}>
      <SliderSteps
        title={props.label}
        least={props.range.least}
        most={props.range.most}
        value={props.value}
        onChange={props.onChange}
      />
    </div>
  </Section>
);

export const sliderOf =
  (
    title: FieldText,
    { fold, name, scale = 1, nameValue = (value) => scaleNumber(value, scale), ...range }: SliderLook,
    { read, write }: BoundNumber,
  ): WiredField =>
  (props) => {
    const value = (): number => read(props.form);
    return (
      <SliderSection
        label={props.form.text(title, name ? { [name]: nameValue(value()) } : {})}
        range={{ ...range, scale }}
        value={value()}
        fold={fold}
        hasInput={name === undefined}
        onChange={(changed) => write(props.form, changed)}
      />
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
  const range = { least: -Number.MAX_SAFE_INTEGER, most: Number.MAX_SAFE_INTEGER, width: 'full' } as const;
  const input: WiredField = (props) => (
    <ScaledInput
      label={props.form.text(title)}
      range={range}
      value={props.form.readLong(highAt, lowAt)}
      onChange={(value) => props.form.writeLong(highAt, lowAt, value)}
    />
  );
  return named(title, input, 'fitted');
};

export const namedNumber = (at: number, title: FieldText, range: NumberRange): WiredField =>
  named(title, number(at, title, range), 'fitted');
