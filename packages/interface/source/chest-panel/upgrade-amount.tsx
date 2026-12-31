import { createMemo } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import styles from './chest-panel.module.css';

interface UpgradeAmountProps {
  readonly amount: number;
  readonly most: number;
  readonly onChange: (amount: number) => void;
}

export const UpgradeAmount = (props: UpgradeAmountProps) => {
  const readText = useWindowTexts();
  const amounts = createMemo(() =>
    Array.from({ length: Math.max(1, props.most) }, (_none, position) => ({
      value: position + 1,
      title: String(position + 1),
    })),
  );
  return (
    <div class={styles['amount']}>
      {readText('wiredchests.upgrade.capacity.amount')}
      <WiredSelect
        title={readText('wiredchests.upgrade.capacity.amount')}
        options={amounts()}
        value={props.amount}
        isDisabled={props.most === 0}
        onChange={props.onChange}
      />
    </div>
  );
};
