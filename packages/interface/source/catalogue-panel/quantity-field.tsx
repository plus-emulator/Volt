import { MOST_PER_PURCHASE } from '@volt/world';
import styles from './quantity-field.module.css';

interface QuantityFieldProps {
  readonly quantity: number;
  readonly isDisabled: boolean;
  readonly onChange: (quantity: number) => void;
}

const readQuantity = (text: string): number => Math.min(MOST_PER_PURCHASE, Math.max(1, Math.trunc(Number(text)) || 1));

export const QuantityField = (props: QuantityFieldProps) => (
  <input
    class={styles['quantity']}
    type="number"
    min="1"
    max={MOST_PER_PURCHASE}
    value={props.quantity}
    disabled={props.isDisabled}
    aria-label="Quantity"
    onInput={(event) => props.onChange(readQuantity(event.currentTarget.value))}
  />
);
