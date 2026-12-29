import { LabelledField } from '../labelled-field/labelled-field.tsx';
import styles from '../text-field/text-field.module.css';

interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  readonly step?: number;
  readonly onChange: (value: number) => void;
}

export const NumberField = (props: NumberFieldProps) => {
  const change = (input: HTMLInputElement): void => {
    const value = Number.isNaN(input.valueAsNumber) ? props.value : input.valueAsNumber;
    const fitted = Math.min(props.most, Math.max(props.least, value));
    input.valueAsNumber = fitted;
    props.onChange(fitted);
  };
  return (
    <LabelledField title={props.title}>
      <input
        class={styles['field']}
        type="number"
        min={props.least}
        max={props.most}
        step={props.step ?? 1}
        value={props.value}
        onChange={(event) => change(event.currentTarget)}
      />
    </LabelledField>
  );
};
