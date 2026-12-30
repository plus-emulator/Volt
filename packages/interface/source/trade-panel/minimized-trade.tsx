import { PushButton } from '../push-button/push-button.tsx';
import styles from './minimized-trade.module.css';

interface MinimizedTradeProps {
  readonly onContinue: () => void;
  readonly onCancel: () => void;
}

export const MinimizedTrade = (props: MinimizedTradeProps) => (
  <section class={styles['trade']} aria-label="Trade">
    <strong class={styles['title']}>You are still trading</strong>
    <div class={styles['commands']}>
      <PushButton onPress={props.onContinue}>Continue</PushButton>
      <PushButton onPress={props.onCancel}>Cancel</PushButton>
    </div>
  </section>
);
