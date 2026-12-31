import textStyles from '../text-field/text-field.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import type { Sale } from './create-sale.ts';
import styles from './sell-panel.module.css';

const LONGEST_NUMBER = 9;
const NOT_DIGITS = /\D/g;

interface DigitInputProps {
  readonly label: string;
  readonly text: string;
  readonly canBeEmpty?: boolean;
  readonly onChange: (wanted: number) => number;
}

const DigitInput = (props: DigitInputProps) => (
  <div class={styles['box']}>
    <input
      class={textStyles['field']}
      type="text"
      inputmode="numeric"
      autocomplete="off"
      aria-label={props.label}
      maxlength={LONGEST_NUMBER}
      value={props.text}
      onInput={(event) => {
        const input = event.currentTarget;
        const digits = input.value.replaceAll(NOT_DIGITS, '');
        const kept = props.onChange(digits === '' ? 0 : Number(digits));
        input.value = digits === '' && props.canBeEmpty ? '' : String(kept);
      }}
    />
  </div>
);

export const SaleFields = (props: { readonly sale: Sale }) => {
  const readText = useWindowTexts();
  const nameAmount = (): string => readText('sellinmarketplace.amount', { max_amount: props.sale.mostAmount });
  return (
    <fieldset class={styles['fields']}>
      <span>{readText('inventory.marketplace.make_offer.price_request')}</span>
      <DigitInput
        label={readText('inventory.marketplace.make_offer.price_request')}
        text={props.sale.price() ? String(props.sale.price()) : ''}
        canBeEmpty
        onChange={props.sale.setPrice}
      />
      <span>{nameAmount()}</span>
      <DigitInput label={nameAmount()} text={String(props.sale.amount())} onChange={props.sale.setAmount} />
    </fieldset>
  );
};
