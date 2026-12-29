import { CheckField, TextField } from '@volt/plugin-api';
import type { HeightChoice } from '../set-height.ts';
import styles from './height-field.module.css';

interface HeightFieldProps {
  readonly height: HeightChoice;
  readonly title: string;
}

const STEP = 0.1;

export const HeightField = (props: HeightFieldProps) => {
  const readHeight = (text: string): void => {
    const height = Number.parseFloat(text);
    if (Number.isFinite(height)) props.height.change({ isOn: true, height });
  };
  return (
    <div class={styles['height']}>
      <CheckField
        title={props.title}
        isChecked={props.height.choice().isOn}
        onChange={(isOn) => props.height.change({ ...props.height.choice(), isOn })}
      />
      <div class={styles['number']}>
        <TextField
          type="number"
          label={props.title}
          step={STEP}
          text={String(props.height.choice().height)}
          isDisabled={!props.height.choice().isOn}
          onInput={readHeight}
        />
      </div>
    </div>
  );
};
