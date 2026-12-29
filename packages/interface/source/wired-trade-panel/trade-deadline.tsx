import { Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import styles from './wired-trade-panel.module.css';

interface TradeDeadlineProps {
  readonly endsAt: number | undefined;
}

export const TradeDeadline = (props: TradeDeadlineProps) => {
  const secondsLeft = createCountdown(() => props.endsAt);
  return (
    <Show when={props.endsAt !== undefined}>
      <p class={styles['deadline']}>{secondsLeft()} seconds left</p>
    </Show>
  );
};
