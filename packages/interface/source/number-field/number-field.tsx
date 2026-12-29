import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberInput } from './number-input.tsx';

interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least: number;
  readonly most: number;
  readonly step?: number;
  readonly onChange: (value: number) => void;
}

export const NumberField = (props: NumberFieldProps) => (
  <LabelledField title={props.title}>
    <NumberInput {...props} />
  </LabelledField>
);
