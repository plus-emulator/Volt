import { LabelledField, NumberInput } from '@volt/plugin-api';

interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly lowest: number;
  readonly highest: number;
  readonly onChange: (value: number) => void;
}

export const NumberField = (props: NumberFieldProps) => (
  <LabelledField title={props.title}>
    <NumberInput
      label={props.title}
      value={props.value}
      least={props.lowest}
      most={props.highest}
      onChange={props.onChange}
    />
  </LabelledField>
);
