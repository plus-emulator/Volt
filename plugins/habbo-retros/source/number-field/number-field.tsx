import { LabelledField, NumberInput } from '@volt/plugin-api';
import styles from './number-field.module.css';

interface NumberFieldProps {
  readonly title: string;
  readonly value: number;
  readonly lowest: number;
  readonly highest: number;
  readonly isNarrow?: boolean;
  readonly onChange: (value: number) => void;
}

export const NumberField = (props: NumberFieldProps) => (
  <div class={styles['field']} data-narrow={props.isNarrow ? '' : undefined}>
    <LabelledField title={props.title}>
      <NumberInput
        label={props.title}
        value={props.value}
        least={props.lowest}
        most={props.highest}
        onChange={props.onChange}
      />
    </LabelledField>
  </div>
);
