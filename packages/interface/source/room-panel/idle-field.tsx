import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './room-panel.module.css';

interface IdleFieldProps {
  readonly title: string;
  readonly isOn: boolean;
  readonly seconds: number;
  readonly isDisabled: boolean;
  readonly onSwitch: (isOn: boolean) => void;
  readonly onChange: (seconds: number) => void;
}

export const IdleField = (props: IdleFieldProps) => (
  <div class={styles['pair']}>
    <CheckField title={props.title} isChecked={props.isOn} isDisabled={props.isDisabled} onChange={props.onSwitch} />
    <LabelledField title="After seconds">
      <TextField
        type="number"
        label={`${props.title} after seconds`}
        text={String(props.seconds)}
        isDisabled={props.isDisabled || !props.isOn}
        onInput={(text) => props.onChange(Math.trunc(Number(text)))}
      />
    </LabelledField>
  </div>
);
