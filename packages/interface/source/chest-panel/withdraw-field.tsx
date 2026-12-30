import { NumberInput } from '../number-field/number-input.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './withdraw-field.module.css';

interface WithdrawFieldProps {
  readonly wanted: number;
  readonly most: number;
  readonly canWithdraw: boolean;
  readonly onChange: (amount: number) => void;
  readonly onWithdraw: (amount: number) => void;
}

export const WithdrawField = (props: WithdrawFieldProps) => {
  const readText = useWindowTexts();
  const amount = () => Math.max(1, Math.min(props.wanted, props.most));
  return (
    <div class={styles['field']}>
      <NumberInput
        label="How many"
        least={1}
        most={Math.max(1, props.most)}
        value={amount()}
        onChange={props.onChange}
      />
      <PushButton isDisabled={!props.canWithdraw || props.most === 0} onPress={() => props.onWithdraw(amount())}>
        {readText('wiredchests.withdraw')}
      </PushButton>
    </div>
  );
};
