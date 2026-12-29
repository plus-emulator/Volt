import { createSignal, Show } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './chest-panel.module.css';

interface StoredCreditsProps {
  readonly credits: number;
  readonly canWithdraw: boolean;
  readonly onWithdraw: (credits: number) => void;
}

export const StoredCredits = (props: StoredCreditsProps) => {
  const [wanted, setWanted] = createSignal(1);
  const amount = () => Math.min(wanted(), props.credits);
  return (
    <>
      <p class={styles['balance']}>{props.credits.toLocaleString()} credits</p>
      <Show when={props.canWithdraw && props.credits > 0}>
        <div class={styles['amount']}>
          <NumberField title="Credits" least={1} most={props.credits} value={amount()} onChange={setWanted} />
          <PushButton onPress={() => props.onWithdraw(amount())}>Take out</PushButton>
        </div>
      </Show>
    </>
  );
};
