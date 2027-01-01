import { LookButton, type PluginApi, TextField } from '@volt/plugin-api';
import styles from './amount-field.module.css';

interface AmountFieldProps {
  readonly text: PluginApi['text'];
  readonly typed: string;
  readonly amount: number;
  readonly most: number;
  readonly isBusy: boolean;
  readonly onChange: (typed: string) => void;
}

export const AmountField = (props: AmountFieldProps) => {
  const isLeast = (): boolean => props.isBusy || props.amount <= 1;
  const isMost = (): boolean => props.isBusy || props.amount >= props.most;
  return (
    <div class={styles['stepper']}>
      <button
        class={styles['step']}
        type="button"
        aria-label={props.text('less')}
        disabled={isLeast()}
        onClick={() => props.onChange(String(props.amount - 1))}
      >
        −
      </button>
      <TextField
        type="number"
        label={props.text('amount')}
        text={props.typed}
        isDisabled={props.isBusy}
        onInput={props.onChange}
      />
      <button
        class={styles['step']}
        type="button"
        aria-label={props.text('more')}
        disabled={isMost()}
        onClick={() => props.onChange(String(props.amount + 1))}
      >
        +
      </button>
      <LookButton look="plain" isDisabled={isMost()} onPress={() => props.onChange(String(props.most))}>
        {props.text('most')}
      </LookButton>
    </div>
  );
};
