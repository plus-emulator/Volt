import { PushButton } from '../push-button/push-button.tsx';
import styles from './purchase-bar.module.css';

interface PurchaseBarProps {
  readonly price: number;
  readonly problem: string;
  readonly onPurchase: () => void;
}

export const PurchaseBar = (props: PurchaseBarProps) => (
  <div class={styles['bar']}>
    <span>{props.problem || `Create a group for ${props.price} credits`}</span>
    <PushButton isMainAction isDisabled={props.problem !== ''} onPress={props.onPurchase}>
      Purchase
    </PushButton>
  </div>
);
