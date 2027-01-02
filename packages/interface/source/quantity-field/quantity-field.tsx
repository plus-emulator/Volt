import { MOST_PER_PURCHASE } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quantity-field.module.css';

interface QuantityFieldProps {
  readonly quantity: number;
  readonly most?: number;
  readonly isDisabled?: boolean;
  readonly onChange: (quantity: number) => void;
}

const readQuantity = (text: string, most: number): number => Math.min(most, Math.max(1, Math.trunc(Number(text)) || 1));

export const QuantityField = (props: QuantityFieldProps) => {
  const readText = useWindowTexts();
  const most = () => props.most ?? MOST_PER_PURCHASE;
  return (
    <input
      class={styles['quantity']}
      data-part="field"
      type="number"
      min="1"
      max={most()}
      value={props.quantity}
      disabled={props.isDisabled}
      aria-label={readText('catalog.bundlewidget.quantity')}
      onInput={(event) => props.onChange(readQuantity(event.currentTarget.value, most()))}
    />
  );
};
