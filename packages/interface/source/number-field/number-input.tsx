import styles from '../text-field/text-field.module.css';

interface NumberInputProps {
  readonly label?: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  readonly step?: number;
  readonly onChange: (value: number) => void;
}

export const NumberInput = (props: NumberInputProps) => {
  const step = () => props.step ?? 1;
  const change = (input: HTMLInputElement): void => {
    const typedValue = Number.isNaN(input.valueAsNumber) ? props.value : input.valueAsNumber;
    const value = Number.isInteger(step()) ? Math.trunc(typedValue) : typedValue;
    const fitted = Math.min(props.most, Math.max(props.least, value));
    input.valueAsNumber = fitted;
    props.onChange(fitted);
  };
  return (
    <input
      class={styles['field']}
      data-part="field"
      type="number"
      aria-label={props.label}
      min={props.least}
      max={props.most}
      step={step()}
      value={props.value}
      onChange={(event) => change(event.currentTarget)}
    />
  );
};
