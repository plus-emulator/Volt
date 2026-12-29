import { createSignal, onCleanup, Show } from 'solid-js';
import styles from './wired-trade-panel.module.css';

interface TradeDeadlineProps {
  readonly endsAt: number | undefined;
}

const SECOND_MILLISECONDS = 1000;

export const TradeDeadline = (props: TradeDeadlineProps) => {
  const [now, setNow] = createSignal(performance.now());
  const clock = setInterval(() => setNow(performance.now()), SECOND_MILLISECONDS);
  onCleanup(() => clearInterval(clock));
  const findSecondsLeft = (endsAt: number) => Math.max(0, Math.ceil((endsAt - now()) / SECOND_MILLISECONDS));
  return (
    <Show when={props.endsAt}>
      {(endsAt) => <p class={styles['deadline']}>{findSecondsLeft(endsAt())} seconds left</p>}
    </Show>
  );
};
