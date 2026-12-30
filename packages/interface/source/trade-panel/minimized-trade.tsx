import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './minimized-trade.module.css';

interface MinimizedTradeProps {
  readonly onContinue: () => void;
  readonly onCancel: () => void;
}

export const MinimizedTrade = (props: MinimizedTradeProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['trade']} aria-label="Trade">
      <strong class={styles['title']}>{readText('inventory.trading.minimized.trade_in_progress')}</strong>
      <div class={styles['commands']}>
        <PushButton onPress={props.onContinue}>{readText('inventory.trading.minimized.continue_trade')}</PushButton>
        <PushButton onPress={props.onCancel}>{readText('generic.cancel')}</PushButton>
      </div>
    </section>
  );
};
